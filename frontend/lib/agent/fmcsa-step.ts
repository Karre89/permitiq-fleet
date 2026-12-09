/**
 * Compliance Agent — FMCSA step of the daily run.
 *
 * 1. loadFmcsaCarriers (once per run, before the company loop): for each
 *    company with a USDOT number, reuse the latest stored snapshot when it
 *    is under FMCSA_REFRESH_DAYS old, otherwise fetch the carrier record
 *    from FMCSA QCMobile (timeout per call, at most FMCSA_CONCURRENCY in
 *    flight) and store it in fmcsa_snapshots. Company-level flags
 *    (authority, UCR scope) are computed and logged on each new fetch.
 * 2. applyFmcsaJobFlags (per company, after jobs advance): put those flags
 *    on the company's open jobs, once per flag kind.
 *
 * Degrades safely: no FMCSA_API_KEY, or no fmcsa_snapshots table
 * (migration 015 not run), skips the whole step and says so in the run
 * summary. FMCSA errors never throw; a failed fetch is retried next run.
 *
 * Only the USDOT number is sent to FMCSA.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  FMCSA_CONCURRENCY,
  FMCSA_MAX_FETCHES_PER_RUN,
  FMCSA_REFRESH_DAYS,
  FMCSA_TIMEOUT_MS,
  carrierToRow,
  fetchCarrier,
  fmcsaSnapshotIsFresh,
  mapWithConcurrency,
  normalizeUsdot,
  rowToCarrier,
  type FetchCarrierResult,
  type FmcsaCarrier,
  type FmcsaSnapshotRow,
} from "@/lib/fmcsa";
import { authorityFlags, mergeFlags, ucrApplicabilityFlag } from "./fmcsa-rules";
import type { CompanySnapshot } from "./drafts";
import { type AgentFlag, type FilingJob } from "./types";

type Db = SupabaseClient;

export interface FmcsaRunSummary {
  status: "ok" | "skipped";
  reason?: string;
  fetched: number;
  reused: number;
  notFound: number;
  failed: number;
  /** Lookups left for the next run because of FMCSA_MAX_FETCHES_PER_RUN. */
  deferred?: number;
}

export interface FmcsaContext {
  carriers: Map<string, FmcsaCarrier>;
  summary: FmcsaRunSummary;
}

export interface FmcsaDeps {
  webKey?: string | null;
  fetchCarrierImpl?: (usdot: string, webKey: string) => Promise<FetchCarrierResult>;
}

/** Company-level flags from a carrier record (authority, UCR scope). */
export function companyFmcsaFlags(carrier: FmcsaCarrier | null, now: Date): AgentFlag[] {
  const flags = authorityFlags(carrier, now);
  const ucr = ucrApplicabilityFlag(carrier, now);
  if (ucr) flags.push(ucr);
  return flags;
}

async function logEvent(db: Db, companyId: string, jobId: string | null, type: string, message: string) {
  const { error } = await db.from("agent_events").insert({
    company_id: companyId,
    job_id: jobId,
    event_type: type,
    message,
  });
  if (error) console.error("[agent] failed to log event:", error.message);
}

function skipped(reason: string): FmcsaContext {
  console.warn(`[agent] FMCSA step skipped: ${reason}`);
  return {
    carriers: new Map(),
    summary: { status: "skipped", reason, fetched: 0, reused: 0, notFound: 0, failed: 0 },
  };
}

export async function loadFmcsaCarriers(
  db: Db,
  companies: CompanySnapshot[],
  now: Date,
  deps: FmcsaDeps = {},
): Promise<FmcsaContext> {
  const webKey = deps.webKey !== undefined ? deps.webKey : process.env.FMCSA_API_KEY;
  if (!webKey) return skipped("FMCSA_API_KEY is not set");

  const withUsdot = companies
    .map((c) => ({ company: c, usdot: normalizeUsdot(c.usdot_number) }))
    .filter((c): c is { company: CompanySnapshot; usdot: string } => c.usdot !== null);

  if (withUsdot.length === 0) {
    return { carriers: new Map(), summary: { status: "ok", fetched: 0, reused: 0, notFound: 0, failed: 0 } };
  }

  const { data: rows, error } = await db
    .from("fmcsa_snapshots")
    .select("*")
    .in(
      "company_id",
      withUsdot.map((c) => c.company.id),
    )
    .order("fetched_at", { ascending: false });
  if (error) {
    return skipped(`fmcsa_snapshots is not available (${error.message}). Run migration 015_fmcsa_snapshots.sql`);
  }

  const latest = new Map<string, FmcsaSnapshotRow>();
  for (const row of (rows ?? []) as FmcsaSnapshotRow[]) {
    const prev = latest.get(row.company_id);
    if (!prev || prev.fetched_at < row.fetched_at) latest.set(row.company_id, row);
  }

  const summary: FmcsaRunSummary = { status: "ok", fetched: 0, reused: 0, notFound: 0, failed: 0 };
  const carriers = new Map<string, FmcsaCarrier>();
  const toFetch: Array<{ company: CompanySnapshot; usdot: string }> = [];

  for (const c of withUsdot) {
    const row = latest.get(c.company.id);
    // A good record is reused for FMCSA_REFRESH_DAYS. A "not found" record
    // is retried after a day, so a corrected USDOT number (or a lookup that
    // only failed for a reason we did not catch) recovers quickly.
    const freshDays = row?.ok ? FMCSA_REFRESH_DAYS : 1;
    if (row && row.usdot === c.usdot && fmcsaSnapshotIsFresh(row.fetched_at, now, freshDays)) {
      summary.reused++;
      const carrier = rowToCarrier(row);
      if (carrier) carriers.set(c.company.id, carrier);
    } else {
      toFetch.push(c);
    }
  }

  const doFetch =
    deps.fetchCarrierImpl ??
    ((usdot: string, key: string) => fetchCarrier(usdot, key, { timeoutMs: FMCSA_TIMEOUT_MS }));

  const deferred = Math.max(0, toFetch.length - FMCSA_MAX_FETCHES_PER_RUN);
  if (deferred > 0) {
    summary.deferred = deferred;
    console.warn(`[agent] FMCSA: ${deferred} lookups deferred to the next run (cap ${FMCSA_MAX_FETCHES_PER_RUN}).`);
  }

  let keyRejected: string | null = null;

  await mapWithConcurrency(toFetch.slice(0, FMCSA_MAX_FETCHES_PER_RUN), FMCSA_CONCURRENCY, async ({ company, usdot }) => {
    if (keyRejected) return; // FMCSA rejected the key: stop calling it this run.
    let result: FetchCarrierResult;
    try {
      result = await doFetch(usdot, webKey);
    } catch (err) {
      result = { ok: false, reason: "network", detail: err instanceof Error ? err.message : String(err) };
    }

    if (!result.ok && result.reason === "bad_key") {
      // Key problem, not a carrier problem: store nothing, tell no customer.
      keyRejected = result.detail ?? "key rejected";
      summary.failed++;
      return;
    }

    if (!result.ok && result.reason !== "not_found") {
      // Transient: nothing stored, so the next run tries again.
      summary.failed++;
      console.warn(`[agent] FMCSA lookup failed for company ${company.id}: ${result.reason} ${result.detail ?? ""}`);
      return;
    }

    const carrier = result.ok ? result.carrier : null;
    const row = carrierToRow(company.id, usdot, carrier, result.ok ? result.raw : null, now, result.ok ? null : "not_found");
    const flags = companyFmcsaFlags(carrier, now);
    row.flags = flags;

    const { error: insertError } = await db.from("fmcsa_snapshots").insert(row);
    if (insertError) {
      // Without a stored row the 7-day limit cannot hold; do not use this
      // read, and let the next run try again.
      summary.failed++;
      console.error(`[agent] failed to store FMCSA snapshot for ${company.id}:`, insertError.message);
      return;
    }

    if (!carrier) {
      summary.notFound++;
      await logEvent(
        db,
        company.id,
        null,
        "fmcsa_not_found",
        `FMCSA has no carrier record for USDOT ${usdot}. Check the USDOT number on the company profile.`,
      );
      return;
    }

    summary.fetched++;
    carriers.set(company.id, carrier);
    await logEvent(
      db,
      company.id,
      null,
      "fmcsa_synced",
      `FMCSA record read for USDOT ${usdot}: ${carrier.legalName ?? "name not returned"}, ${carrier.operationDesc ?? "operation not returned"}, ${carrier.powerUnits ?? "?"} power units, ${carrier.drivers ?? "?"} drivers.`,
    );
    for (const flag of flags) {
      await logEvent(db, company.id, null, flag.severity === "high" ? "fmcsa_alert" : "fmcsa_flag", `[${flag.severity}] ${flag.message}`);
    }
  });

  if (keyRejected) {
    summary.status = "skipped";
    summary.reason = `FMCSA rejected FMCSA_API_KEY ("${keyRejected}"). Replace the key in Vercel; nothing was stored for the affected companies.`;
    console.error(`[agent] ${summary.reason}`);
  }

  return { carriers, summary };
}

const FLAGGABLE: FilingJob["status"][] = [
  "upcoming",
  "data_needed",
  "escalated",
  "drafted",
  "flagged",
  "awaiting_approval",
];

/**
 * Put the company's FMCSA flags on its open jobs: authority flags on
 * every open job, the UCR-scope flag on UCR jobs. A flag kind already on
 * a job (resolved or not) is not added again. A clean draft that gains
 * a flag becomes "flagged". Approved, submitted and confirmed jobs are
 * never touched.
 */
export async function applyFmcsaJobFlags(
  db: Db,
  company: CompanySnapshot,
  carrier: FmcsaCarrier | undefined,
  now: Date,
): Promise<number> {
  if (!carrier) return 0;
  const authority = authorityFlags(carrier, now);
  const ucr = ucrApplicabilityFlag(carrier, now);
  if (authority.length === 0 && !ucr) return 0;

  const { data: jobRows, error } = await db
    .from("filing_jobs")
    .select("id, status, filing_type, flags")
    .eq("company_id", company.id)
    .in("status", FLAGGABLE);
  if (error || !jobRows) return 0;

  let changed = 0;
  for (const job of jobRows as Array<Pick<FilingJob, "id" | "status" | "filing_type" | "flags">>) {
    const incoming = job.filing_type === "UCR" && ucr ? [...authority, ucr] : authority;
    const { flags, added } = mergeFlags(job.flags ?? [], incoming);
    if (added.length === 0) continue;
    const patch: Record<string, unknown> = { flags };
    if (job.status === "drafted") patch.status = "flagged";
    const { error: updateError } = await db.from("filing_jobs").update(patch).eq("id", job.id);
    if (updateError) {
      console.error(`[agent] failed to flag job ${job.id}:`, updateError.message);
      continue;
    }
    changed++;
    await logEvent(
      db,
      company.id,
      job.id,
      "flags_raised",
      `${added.length} FMCSA flag${added.length === 1 ? "" : "s"} raised: ${added.map((f) => f.message).join(" ")}`,
    );
  }
  return changed;
}
