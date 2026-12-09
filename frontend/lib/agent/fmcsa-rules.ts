/**
 * Compliance Agent — rules that use the FMCSA carrier record (pure).
 *
 * Every rule cites its source. None of them deletes or overwrites
 * customer data: they correct a deadline date the agent itself set,
 * choose the fleet size used to price a draft, or raise a flag for a
 * person to look at.
 *
 *   MCS-150:   49 CFR 390.19T(b)(2)-(3), biennial update by USDOT digits.
 *   UCR scope: 49 U.S.C. 14504a; UCR applies to interstate motor
 *              carriers, brokers, freight forwarders and leasing
 *              companies (plan.ucr.gov).
 *   UCR size:  UCR Plan fee brackets (plan.ucr.gov): fleet size is the
 *              number of power units on the carrier's most recent
 *              MCS-150, or the number operated in the 12 months ending
 *              June 30 before the registration year.
 *   Authority: 49 U.S.C. 13901-13902; FMCSA "allowed to operate" status.
 */

import { mcs150DueDateForUsdot } from "@/lib/compliance-deadlines";
import type { FmcsaCarrier } from "@/lib/fmcsa";
import { makeFlag, unresolvedFlags, type AgentFlag } from "./types";

export const FMCSA_RULE_CITATIONS = {
  mcs150: "49 CFR 390.19T(b)(2)-(3): MCS-150 update every 24 months, due the last day of the month set by the USDOT number's last digit, odd or even years by the next-to-last digit",
  ucrScope: "49 U.S.C. 14504a and the UCR Plan (plan.ucr.gov): UCR applies to motor carriers, brokers, freight forwarders and leasing companies in interstate commerce",
  ucrFleetSize: "UCR Plan fee brackets (plan.ucr.gov): fleet size is the power units on the most recent MCS-150, or those operated in the 12 months ending June 30 before the registration year",
  authority: "49 U.S.C. 13901-13902 and the FMCSA carrier record: a for-hire carrier needs active operating authority, and FMCSA marks whether the carrier is allowed to operate",
} as const;

/** Flag kinds raised from FMCSA data. Drafting keeps these (see keepFmcsaFlags). */
export const FMCSA_FLAG_PREFIX = "fmcsa_";

function toDateStr(d: Date): string {
  return d.toISOString().split("T")[0];
}

function lastDayOfMonth(year: number, month1to12: number): Date {
  return new Date(Date.UTC(year, month1to12, 0));
}

function daysUntil(dateStr: string, now: Date): number {
  const due = new Date(`${dateStr}T00:00:00Z`);
  return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function statusFor(dueDate: string, now: Date): "upcoming" | "due_soon" | "overdue" {
  const d = daysUntil(dueDate, now);
  if (d < 0) return "overdue";
  if (d <= 14) return "due_soon";
  return "upcoming";
}

// --- a. MCS-150 from FMCSA's last filing date ---

export interface Mcs150Fmcsa {
  dueDate: string;
  status: "upcoming" | "due_soon" | "overdue";
  overdue: boolean;
  reason: string;
}

/**
 * The most recent scheduled MCS-150 date strictly before `now` for this
 * USDOT number, or null when the number is unknown.
 */
export function previousMcs150DueDate(usdot: string | null | undefined, now: Date): Date | null {
  const next = mcs150DueDateForUsdot(usdot, now);
  if (!next) return null;
  return lastDayOfMonth(next.getUTCFullYear() - 2, next.getUTCMonth() + 1);
}

/**
 * Decide the MCS-150 deadline from FMCSA's record. The FMCSA date wins
 * over the USDOT-digit estimate when present.
 *
 * Past due when FMCSA has no MCS-150 in the 24 months ending on the most
 * recent scheduled date (the carrier missed that date), or when FMCSA's
 * own "MCS-150 outdated" indicator is Y and no date is returned. Then
 * the deadline is the missed date, marked overdue, so a job opens.
 *
 * This is deliberately conservative: a filing anywhere in those 24
 * months counts as on time, so a carrier is never called overdue on a
 * reading of the rule stricter than the regulation.
 *
 * When FMCSA shows the carrier is current but the deadline still sits on
 * a past date, move it to the next scheduled date.
 *
 * Returns null when there is nothing to change or no FMCSA data to use.
 */
export function mcs150FromFmcsa(
  usdot: string | null | undefined,
  carrier: Pick<FmcsaCarrier, "mcs150Date" | "mcs150Outdated"> | null,
  currentDueDate: string | null,
  now: Date,
): Mcs150Fmcsa | null {
  if (!carrier) return null;
  const next = mcs150DueDateForUsdot(usdot, now);
  const prev = previousMcs150DueDate(usdot, now);
  if (!next || !prev) return null;

  const windowStart = lastDayOfMonth(prev.getUTCFullYear() - 2, prev.getUTCMonth() + 1);
  const today = toDateStr(now);

  let overdue: boolean | null = null;
  let basis = "";
  if (carrier.mcs150Date && carrier.mcs150Date <= today) {
    overdue = carrier.mcs150Date <= toDateStr(windowStart);
    basis = `FMCSA's last MCS-150 is dated ${carrier.mcs150Date}`;
  } else if (carrier.mcs150Outdated === true) {
    overdue = true;
    basis = "FMCSA marks this carrier's MCS-150 as outdated";
  } else if (carrier.mcs150Outdated === false && !carrier.mcs150Date) {
    overdue = false;
    basis = "FMCSA does not mark this carrier's MCS-150 as outdated";
  }
  if (overdue === null) return null;

  if (overdue) {
    const dueDate = toDateStr(prev);
    if (currentDueDate === dueDate) return null;
    return {
      dueDate,
      status: "overdue",
      overdue: true,
      reason: `MCS-150 is past due: ${basis}, and the scheduled date ${dueDate} has passed with no update on record (${FMCSA_RULE_CITATIONS.mcs150}).`,
    };
  }

  if (currentDueDate && currentDueDate < today) {
    const dueDate = toDateStr(next);
    return {
      dueDate,
      status: statusFor(dueDate, now),
      overdue: false,
      reason: `MCS-150 is current: ${basis}. Next scheduled date ${dueDate} (${FMCSA_RULE_CITATIONS.mcs150}).`,
    };
  }
  return null;
}

// --- b. UCR applicability ---

/**
 * UCR may not apply when FMCSA lists the carrier as intrastate only and
 * it holds no active broker authority. Never removes anything: returns
 * a flag for a person to confirm.
 */
export function ucrApplicabilityFlag(
  carrier: Pick<FmcsaCarrier, "operation" | "operationDesc" | "brokerAuthority"> | null,
  now: Date,
): AgentFlag | null {
  if (!carrier) return null;
  if (carrier.operation !== "intrastate_hm" && carrier.operation !== "intrastate_non_hm") return null;
  if (carrier.brokerAuthority === "active") return null;
  return makeFlag(
    "fmcsa_ucr_may_not_apply",
    `FMCSA lists this carrier as ${carrier.operationDesc ?? "intrastate only"}. UCR may not apply: it covers interstate carriers, brokers, freight forwarders and leasing companies. Confirm before filing or closing this job (${FMCSA_RULE_CITATIONS.ucrScope}).`,
    "medium",
    now,
  );
}

// --- c. Fleet size for the UCR bracket ---

export interface UcrFleetSize {
  fleetSize: number;
  source: "permitiq_trucks" | "fmcsa_power_units";
  flag: AgentFlag | null;
}

/**
 * Fleet size for the UCR bracket. FMCSA power units are used when
 * PermitIQ has no trucks on file or fewer than FMCSA reports. Any
 * disagreement raises a flag; the trucks on file are never changed.
 */
export function ucrFleetSize(
  permitiqTrucks: number,
  fmcsaPowerUnits: number | null | undefined,
  now: Date,
): UcrFleetSize {
  const fmcsa = typeof fmcsaPowerUnits === "number" && fmcsaPowerUnits > 0 ? fmcsaPowerUnits : null;
  if (fmcsa === null || fmcsa === permitiqTrucks) {
    return { fleetSize: permitiqTrucks, source: "permitiq_trucks", flag: null };
  }
  const useFmcsa = permitiqTrucks <= 0 || permitiqTrucks < fmcsa;
  const flag = makeFlag(
    "fmcsa_power_units_mismatch",
    `FMCSA reports ${fmcsa} power unit${fmcsa === 1 ? "" : "s"}; PermitIQ has ${permitiqTrucks} truck${permitiqTrucks === 1 ? "" : "s"} on file. The UCR fee is priced on ${useFmcsa ? fmcsa : permitiqTrucks}. Confirm the fleet size and update either record if it is wrong (${FMCSA_RULE_CITATIONS.ucrFleetSize}).`,
    "medium",
    now,
  );
  return {
    fleetSize: useFmcsa ? fmcsa : permitiqTrucks,
    source: useFmcsa ? "fmcsa_power_units" : "permitiq_trucks",
    flag,
  };
}

// --- d. Authority / allowed to operate ---

/**
 * High-severity flags for a carrier FMCSA shows cannot legally operate:
 * not allowed to operate, an inactive USDOT number, or operating
 * authority that is inactive with no other authority type active.
 * A carrier with no authority at all ("none") is not flagged: private
 * and exempt carriers do not need operating authority.
 */
export function authorityFlags(
  carrier: Pick<
    FmcsaCarrier,
    "allowedToOperate" | "usdotStatus" | "commonAuthority" | "contractAuthority" | "brokerAuthority"
  > | null,
  now: Date,
): AgentFlag[] {
  if (!carrier) return [];
  const flags: AgentFlag[] = [];
  if (carrier.allowedToOperate === false) {
    flags.push(
      makeFlag(
        "fmcsa_not_allowed_to_operate",
        `FMCSA shows this carrier is NOT allowed to operate. Check the carrier's FMCSA record before any filing (${FMCSA_RULE_CITATIONS.authority}).`,
        "high",
        now,
      ),
    );
  }
  if (carrier.usdotStatus === "inactive") {
    flags.push(
      makeFlag(
        "fmcsa_usdot_inactive",
        `FMCSA lists this USDOT number as inactive (${FMCSA_RULE_CITATIONS.authority}).`,
        "high",
        now,
      ),
    );
  }
  const types = [
    ["common", carrier.commonAuthority],
    ["contract", carrier.contractAuthority],
    ["broker", carrier.brokerAuthority],
  ] as const;
  const inactive = types.filter(([, s]) => s === "inactive").map(([t]) => t);
  const anyActive = types.some(([, s]) => s === "active");
  if (inactive.length > 0 && !anyActive) {
    flags.push(
      makeFlag(
        "fmcsa_authority_inactive",
        `FMCSA shows ${inactive.join(" and ")} operating authority as inactive, with no active authority (${FMCSA_RULE_CITATIONS.authority}).`,
        "high",
        now,
      ),
    );
  }
  return flags;
}

// --- Flag bookkeeping ---

/**
 * Add incoming flags whose kind is not already on the job (resolved or
 * not), so a weekly FMCSA read does not repeat a flag a person already
 * dealt with.
 */
export function mergeFlags(existing: AgentFlag[], incoming: AgentFlag[]): { flags: AgentFlag[]; added: AgentFlag[] } {
  const kinds = new Set(existing.map((f) => f.kind));
  const added = incoming.filter((f) => !kinds.has(f.kind));
  return { flags: [...existing, ...added], added };
}

/** FMCSA flags already on a job, kept when the job is drafted again. */
export function keepFmcsaFlags(existing: AgentFlag[] | null | undefined): AgentFlag[] {
  return (existing ?? []).filter((f) => f.kind.startsWith(FMCSA_FLAG_PREFIX));
}

/** Status for a freshly built draft: flagged when any flag is still open. */
export function draftStatusFor(flags: AgentFlag[]): "drafted" | "flagged" {
  return unresolvedFlags({ flags }).length > 0 ? "flagged" : "drafted";
}
