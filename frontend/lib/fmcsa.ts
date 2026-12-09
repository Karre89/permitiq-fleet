/**
 * FMCSA QCMobile carrier lookup, shared by the agent run.
 *
 * API: GET https://mobile.fmcsa.dot.gov/qc/services/carriers/{usdot}?webKey=...
 * (same endpoint as app/api/fmcsa/lookup/route.ts). The webKey is free
 * from the FMCSA developer portal (https://mobile.fmcsa.dot.gov/QCDevsite/,
 * Login.gov sign-in) and is read from the FMCSA_API_KEY env var.
 *
 * Only the USDOT number is sent to FMCSA. No other customer data leaves
 * PermitIQ.
 *
 * Field names: FMCSA's published element list is incomplete and spells
 * some fields differently from live responses (e.g. allowToOperate vs
 * allowedToOperate), so the parser accepts the known spellings and
 * leaves a field null when it is absent. Confirm against one live
 * response after the key is set; parseCarrier keeps the raw record so
 * nothing is lost.
 */

export const FMCSA_BASE_URL = "https://mobile.fmcsa.dot.gov/qc/services/carriers";

/** Snapshot refresh interval. See fmcsaSnapshotIsFresh. */
export const FMCSA_REFRESH_DAYS = 7;
export const FMCSA_TIMEOUT_MS = 8000;
export const FMCSA_CONCURRENCY = 3;
/**
 * Cap on new FMCSA fetches per agent run, so one cron call stays short
 * (worst case ceil(30 / 3) x 8 s timeouts = 80 s). Companies past the
 * cap are fetched on the next run.
 */
export const FMCSA_MAX_FETCHES_PER_RUN = 30;

export type AuthorityStatus = "active" | "inactive" | "none" | null;

export interface FmcsaCarrier {
  usdot: string;
  legalName: string | null;
  dbaName: string | null;
  /** USDOT registration status: A = active, I = inactive. */
  usdotStatus: "active" | "inactive" | null;
  allowedToOperate: boolean | null;
  commonAuthority: AuthorityStatus;
  contractAuthority: AuthorityStatus;
  brokerAuthority: AuthorityStatus;
  /** "interstate" | "intrastate_hm" | "intrastate_non_hm" */
  operation: "interstate" | "intrastate_hm" | "intrastate_non_hm" | null;
  operationDesc: string | null;
  powerUnits: number | null;
  drivers: number | null;
  /** YYYY-MM-DD of the last MCS-150 on FMCSA's record, when returned. */
  mcs150Date: string | null;
  mcs150MileageYear: number | null;
  /** FMCSA's own "MCS-150 outdated" indicator, when returned. */
  mcs150Outdated: boolean | null;
  address: {
    street: string | null;
    city: string | null;
    state: string | null;
    zip: string | null;
  };
}

type Raw = Record<string, unknown>;

function pick(raw: Raw, keys: string[]): unknown {
  for (const k of keys) {
    if (raw[k] !== undefined && raw[k] !== null && raw[k] !== "") return raw[k];
  }
  return null;
}

function str(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s ? s : null;
}

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function yesNo(v: unknown): boolean | null {
  const s = str(v)?.toUpperCase();
  if (s === "Y" || s === "YES" || s === "TRUE") return true;
  if (s === "N" || s === "NO" || s === "FALSE") return false;
  return null;
}

function authority(v: unknown): AuthorityStatus {
  const s = str(v)?.toUpperCase();
  if (s === "A" || s === "ACTIVE") return "active";
  if (s === "I" || s === "INACTIVE") return "inactive";
  if (s === "N" || s === "NONE") return "none";
  return null;
}

/** Accepts YYYY-MM-DD, ISO timestamps and MM/DD/YYYY. */
export function normalizeFmcsaDate(v: unknown): string | null {
  const s = str(v);
  if (!s) return null;
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (m) return `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  return null;
}

function operationFrom(raw: Raw): { operation: FmcsaCarrier["operation"]; desc: string | null } {
  const op = raw.carrierOperation;
  let code: string | null = null;
  let desc: string | null = null;
  if (op && typeof op === "object") {
    code = str((op as Raw).carrierOperationCode)?.toUpperCase() ?? null;
    desc = str((op as Raw).carrierOperationDesc);
  } else {
    desc = str(op);
  }
  // QCMobile codes: A = Interstate, B = Intrastate Only (HM),
  // C = Intrastate Only (Non-HM).
  if (code === "A") return { operation: "interstate", desc };
  if (code === "B") return { operation: "intrastate_hm", desc };
  if (code === "C") return { operation: "intrastate_non_hm", desc };
  const d = (desc ?? "").toLowerCase();
  if (d.includes("intrastate")) {
    return { operation: d.includes("non") ? "intrastate_non_hm" : "intrastate_hm", desc };
  }
  if (d.includes("interstate")) return { operation: "interstate", desc };
  return { operation: null, desc };
}

/**
 * Parse a QCMobile /carriers/{usdot} response body. Returns null when
 * there is no carrier record (FMCSA answers 200 with content: null for
 * an unknown USDOT number).
 */
export function parseCarrier(body: unknown, usdot: string): FmcsaCarrier | null {
  const content = (body as Raw | null)?.content as Raw | null | undefined;
  const raw = (content?.carrier ?? null) as Raw | null;
  if (!raw || typeof raw !== "object") return null;

  const { operation, desc } = operationFrom(raw);
  const status = str(raw.statusCode)?.toUpperCase();

  return {
    usdot: str(raw.dotNumber) ?? usdot,
    legalName: str(raw.legalName),
    dbaName: str(raw.dbaName),
    usdotStatus: status === "A" ? "active" : status === "I" ? "inactive" : null,
    allowedToOperate: yesNo(pick(raw, ["allowedToOperate", "allowToOperate"])),
    commonAuthority: authority(raw.commonAuthorityStatus),
    contractAuthority: authority(raw.contractAuthorityStatus),
    brokerAuthority: authority(raw.brokerAuthorityStatus),
    operation,
    operationDesc: desc,
    powerUnits: num(raw.totalPowerUnits),
    drivers: num(raw.totalDrivers),
    mcs150Date: normalizeFmcsaDate(pick(raw, ["mcs150FormDate", "mcs150Date", "mcs150_date"])),
    mcs150MileageYear: num(pick(raw, ["mcs150MileageYear", "mcs150MileageYr", "mcs150_mileage_year"])),
    mcs150Outdated: yesNo(raw.mcs150Outdated),
    address: {
      street: str(raw.phyStreet),
      city: str(raw.phyCity),
      state: str(raw.phyState),
      zip: str(pick(raw, ["phyZipcode", "phyZip"])),
    },
  };
}

/** Digits only; null when the USDOT number is not 1-8 digits. */
export function normalizeUsdot(usdot: string | null | undefined): string | null {
  const digits = (usdot ?? "").replace(/\D/g, "");
  return /^\d{1,8}$/.test(digits) ? digits : null;
}

/**
 * Is a stored snapshot recent enough to skip a new fetch?
 *
 * N = 7 days. The fields used here change rarely (authority status,
 * fleet size, the biennial MCS-150 date), FMCSA's own data refreshes on
 * a daily-to-weekly cadence, and the MCS-150 and UCR deadlines are months
 * apart, so a weekly read catches every change in time to act on it
 * while keeping calls to a public government service low. An authority
 * revocation can therefore take up to a week to show; the dashboard
 * lookup route still gives a live read on demand.
 */
export function fmcsaSnapshotIsFresh(
  fetchedAt: string | null | undefined,
  now: Date,
  days: number = FMCSA_REFRESH_DAYS,
): boolean {
  if (!fetchedAt) return false;
  const t = new Date(fetchedAt).getTime();
  if (!Number.isFinite(t)) return false;
  return now.getTime() - t < days * 24 * 60 * 60 * 1000;
}

export type FetchCarrierResult =
  | { ok: true; carrier: FmcsaCarrier; raw: unknown }
  | {
      ok: false;
      reason: "not_found" | "bad_key" | "http_error" | "timeout" | "network" | "bad_response";
      detail?: string;
    };

/**
 * FMCSA answers a rejected or missing webKey with HTTP 404 and a string
 * content such as "Webkey not found" or "Must provide Webkey" (checked
 * live 2026-12-09). That is NOT "no carrier": treat it as a key problem.
 */
export function isWebKeyError(body: unknown): boolean {
  const content = (body as { content?: unknown } | null)?.content;
  return typeof content === "string" && /webkey/i.test(content);
}

/**
 * Fetch one carrier record. Never throws: every failure comes back as
 * { ok: false } so the agent run carries on. `fetchImpl` is injectable
 * so tests make no network calls.
 */
export async function fetchCarrier(
  usdot: string,
  webKey: string,
  opts: { timeoutMs?: number; fetchImpl?: typeof fetch } = {},
): Promise<FetchCarrierResult> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? FMCSA_TIMEOUT_MS);
  try {
    const res = await fetchImpl(
      `${FMCSA_BASE_URL}/${encodeURIComponent(usdot)}?webKey=${encodeURIComponent(webKey)}`,
      { headers: { Accept: "application/json" }, signal: controller.signal },
    );
    if (res.status === 404 || res.status === 401 || res.status === 403) {
      let errBody: unknown = null;
      try {
        errBody = await res.json();
      } catch {
        errBody = null;
      }
      if (isWebKeyError(errBody) || res.status !== 404) {
        const content = (errBody as { content?: unknown } | null)?.content;
        return {
          ok: false,
          reason: "bad_key",
          detail: typeof content === "string" ? content : `HTTP ${res.status}`,
        };
      }
      return { ok: false, reason: "not_found" };
    }
    if (!res.ok) return { ok: false, reason: "http_error", detail: `HTTP ${res.status}` };
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      return { ok: false, reason: "bad_response", detail: "response was not JSON" };
    }
    const carrier = parseCarrier(body, usdot);
    if (!carrier) return { ok: false, reason: "not_found" };
    return { ok: true, carrier, raw: (body as Raw).content ?? body };
  } catch (err) {
    if (controller.signal.aborted) return { ok: false, reason: "timeout" };
    return { ok: false, reason: "network", detail: err instanceof Error ? err.message : String(err) };
  } finally {
    clearTimeout(timer);
  }
}

/** Run `fn` over `items` with at most `limit` in flight. Order is kept. */
export async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return results;
}

// --- Snapshot rows (migration 015 fmcsa_snapshots) ---

export interface FmcsaSnapshotRow {
  id?: string;
  company_id: string;
  usdot: string;
  fetched_at: string;
  ok: boolean;
  error: string | null;
  raw: unknown;
  legal_name: string | null;
  dba_name: string | null;
  usdot_status: FmcsaCarrier["usdotStatus"];
  allowed_to_operate: boolean | null;
  common_authority: AuthorityStatus;
  contract_authority: AuthorityStatus;
  broker_authority: AuthorityStatus;
  carrier_operation: FmcsaCarrier["operation"];
  carrier_operation_desc: string | null;
  power_units: number | null;
  drivers: number | null;
  mcs150_date: string | null;
  mcs150_mileage_year: number | null;
  mcs150_outdated: boolean | null;
  phy_street: string | null;
  phy_city: string | null;
  phy_state: string | null;
  phy_zip: string | null;
  flags: unknown[];
}

export function carrierToRow(
  companyId: string,
  usdot: string,
  carrier: FmcsaCarrier | null,
  raw: unknown,
  fetchedAt: Date,
  error: string | null = null,
): FmcsaSnapshotRow {
  return {
    company_id: companyId,
    usdot,
    fetched_at: fetchedAt.toISOString(),
    ok: carrier !== null,
    error,
    raw: raw ?? null,
    legal_name: carrier?.legalName ?? null,
    dba_name: carrier?.dbaName ?? null,
    usdot_status: carrier?.usdotStatus ?? null,
    allowed_to_operate: carrier?.allowedToOperate ?? null,
    common_authority: carrier?.commonAuthority ?? null,
    contract_authority: carrier?.contractAuthority ?? null,
    broker_authority: carrier?.brokerAuthority ?? null,
    carrier_operation: carrier?.operation ?? null,
    carrier_operation_desc: carrier?.operationDesc ?? null,
    power_units: carrier?.powerUnits ?? null,
    drivers: carrier?.drivers ?? null,
    mcs150_date: carrier?.mcs150Date ?? null,
    mcs150_mileage_year: carrier?.mcs150MileageYear ?? null,
    mcs150_outdated: carrier?.mcs150Outdated ?? null,
    phy_street: carrier?.address.street ?? null,
    phy_city: carrier?.address.city ?? null,
    phy_state: carrier?.address.state ?? null,
    phy_zip: carrier?.address.zip ?? null,
    flags: [],
  };
}

/** Rebuild the parsed carrier from a stored row; null for a not-found row. */
export function rowToCarrier(row: FmcsaSnapshotRow): FmcsaCarrier | null {
  if (!row.ok) return null;
  return {
    usdot: row.usdot,
    legalName: row.legal_name,
    dbaName: row.dba_name,
    usdotStatus: row.usdot_status,
    allowedToOperate: row.allowed_to_operate,
    commonAuthority: row.common_authority,
    contractAuthority: row.contract_authority,
    brokerAuthority: row.broker_authority,
    operation: row.carrier_operation,
    operationDesc: row.carrier_operation_desc,
    powerUnits: row.power_units,
    drivers: row.drivers,
    mcs150Date: row.mcs150_date ? String(row.mcs150_date).slice(0, 10) : null,
    mcs150MileageYear: row.mcs150_mileage_year,
    mcs150Outdated: row.mcs150_outdated,
    address: {
      street: row.phy_street,
      city: row.phy_city,
      state: row.phy_state,
      zip: row.phy_zip,
    },
  };
}
