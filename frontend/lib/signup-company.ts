/**
 * Signup DOT auto-fill.
 *
 * The register form asks for the USDOT number first, looks the carrier up
 * in FMCSA's public record (app/api/fmcsa/signup-lookup), and pre-fills
 * the company fields. The person checks and edits them before the account
 * is created; nothing from FMCSA is saved without that.
 *
 * The confirmed company rides in the new user's metadata as
 * `pending_company`. finishPendingCompany() turns it into a real company
 * (create_company RPC) the first time the person is signed in, which
 * covers both "signed in right away" and "confirmed email, then signed in".
 */

import type { FetchCarrierResult, FmcsaCarrier } from "./fmcsa";

export interface SignupCompany {
  usdot_number: string;
  name: string;
  mc_number: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  phone: string;
  /** Where the values came from; kept for the audit trail. */
  source: "fmcsa" | "manual";
}

export interface SignupLookupFound {
  found: true;
  company: SignupCompany;
  /** Shown for reference only; PermitIQ does not store these counts. */
  fleet: { powerUnits: number | null; drivers: number | null };
}

export interface SignupLookupMissing {
  found: false;
  reason: "not_found" | "unavailable";
  message: string;
}

export type SignupLookupResponse = SignupLookupFound | SignupLookupMissing;

export const NOT_FOUND_MESSAGE =
  "We couldn't find that USDOT number in FMCSA's records. Check the number, or enter your company details below.";

export const UNAVAILABLE_MESSAGE =
  "We couldn't reach FMCSA just now. Enter your company details below. You can re-check them against FMCSA later from the Company page.";

export const emptySignupCompany = (usdot = ""): SignupCompany => ({
  usdot_number: usdot,
  name: "",
  mc_number: "",
  address: "",
  city: "",
  state: "",
  zip_code: "",
  phone: "",
  source: "manual",
});

type Raw = Record<string, unknown>;

function rawCarrier(raw: unknown): Raw {
  if (raw && typeof raw === "object") {
    const r = raw as Raw;
    if (r.carrier && typeof r.carrier === "object") return r.carrier as Raw;
    return r;
  }
  return {};
}

function rawStr(v: unknown): string {
  return v === null || v === undefined ? "" : String(v).trim();
}

/** "MC-123456" from FMCSA's mcMxFfNumbers (string or array of {prefix, number}). */
export function extractMcNumber(mcData: unknown): string {
  if (!mcData) return "";
  if (typeof mcData === "string") return mcData.trim();
  if (Array.isArray(mcData)) {
    const mc = mcData.find((n) => n && typeof n === "object" && (n as Raw).prefix === "MC") as Raw | undefined;
    return mc ? `MC-${rawStr(mc.number)}` : "";
  }
  return "";
}

/** Maps a parsed FMCSA carrier (plus its raw record) to signup company fields. */
export function carrierToSignupCompany(carrier: FmcsaCarrier, raw: unknown): SignupCompany {
  const r = rawCarrier(raw);
  return {
    usdot_number: carrier.usdot,
    name: carrier.legalName ?? "",
    mc_number: extractMcNumber(r.mcMxFfNumbers),
    address: carrier.address.street ?? "",
    city: carrier.address.city ?? "",
    state: (carrier.address.state ?? "").toUpperCase().slice(0, 2),
    zip_code: carrier.address.zip ?? "",
    phone: rawStr(r.phyPhone ?? r.telephone),
    source: "fmcsa",
  };
}

/** Turns a fetchCarrier result into what the signup form needs. */
export function toSignupLookupResponse(result: FetchCarrierResult): SignupLookupResponse {
  if (result.ok) {
    return {
      found: true,
      company: carrierToSignupCompany(result.carrier, result.raw),
      fleet: { powerUnits: result.carrier.powerUnits, drivers: result.carrier.drivers },
    };
  }
  if (result.reason === "not_found") {
    return { found: false, reason: "not_found", message: NOT_FOUND_MESSAGE };
  }
  // bad_key, timeout, network, http_error, bad_response: FMCSA could not
  // answer. Never present that as "your number is wrong".
  return { found: false, reason: "unavailable", message: UNAVAILABLE_MESSAGE };
}

/** Returns an error message, or null when the company fields can be saved. */
export function validateSignupCompany(c: SignupCompany): string | null {
  if (!/^\d{1,8}$/.test(c.usdot_number.trim())) return "USDOT number must be 1 to 8 digits.";
  if (c.name.trim().length < 2) return "Company name is required.";
  if (c.state.trim() && !/^[A-Za-z]{2}$/.test(c.state.trim())) return "State must be 2 letters.";
  return null;
}

/** Trimmed copy, state upper-cased; the shape create_company expects (plus source). */
export function cleanSignupCompany(c: SignupCompany): SignupCompany {
  return {
    usdot_number: c.usdot_number.trim(),
    name: c.name.trim(),
    mc_number: c.mc_number.trim(),
    address: c.address.trim(),
    city: c.city.trim(),
    state: c.state.trim().toUpperCase(),
    zip_code: c.zip_code.trim(),
    phone: c.phone.trim(),
    source: c.source,
  };
}

/** Reads a pending company out of user metadata; null if absent or malformed. */
export function readPendingCompany(metadata: unknown): SignupCompany | null {
  if (!metadata || typeof metadata !== "object") return null;
  const p = (metadata as Raw).pending_company;
  if (!p || typeof p !== "object") return null;
  const r = p as Raw;
  const c: SignupCompany = {
    usdot_number: rawStr(r.usdot_number),
    name: rawStr(r.name),
    mc_number: rawStr(r.mc_number),
    address: rawStr(r.address),
    city: rawStr(r.city),
    state: rawStr(r.state),
    zip_code: rawStr(r.zip_code),
    phone: rawStr(r.phone),
    source: r.source === "fmcsa" ? "fmcsa" : "manual",
  };
  return validateSignupCompany(c) ? null : c;
}

/** Minimal client surface used by finishPendingCompany (keeps it testable). */
export interface PendingCompanyClient {
  rpc(fn: "create_company", args: { company: Record<string, string> }): PromiseLike<{
    data: unknown;
    error: { message?: string; code?: string } | null;
  }>;
  auth: {
    updateUser(attrs: { data: Record<string, unknown> }): PromiseLike<{ error: unknown }>;
  };
}

export type FinishResult = "created" | "none" | "already_linked" | "failed";

/**
 * Creates the company saved at signup, if there is one and the profile has
 * no company yet. Clears the pending entry once it is used (or once the
 * profile turns out to be linked already) so it never runs twice.
 */
export async function finishPendingCompany(
  client: PendingCompanyClient,
  opts: { profileCompanyId: string | null | undefined; metadata: unknown },
): Promise<FinishResult> {
  const pending = readPendingCompany(opts.metadata);
  if (!pending) return "none";
  if (opts.profileCompanyId) {
    await client.auth.updateUser({ data: { pending_company: null } });
    return "already_linked";
  }
  // `source` is not a companies column; create_company ignores unknown keys,
  // but keep the payload to the columns it reads.
  const { source: _source, ...company } = cleanSignupCompany(pending);
  const { error } = await client.rpc("create_company", { company });
  if (error) {
    // 23505 = "You already belong to a company" (another tab won the race).
    if (error.code === "23505") {
      await client.auth.updateUser({ data: { pending_company: null } });
      return "already_linked";
    }
    console.error("[signup] create_company from pending signup failed:", error.message ?? error);
    return "failed";
  }
  await client.auth.updateUser({ data: { pending_company: null } });
  return "created";
}
