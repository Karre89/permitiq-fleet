/**
 * Compliance Agent — deadline accuracy rules (pure functions).
 *
 * Every rule here cites the regulation or official source it encodes.
 * The runner uses these to correct placeholder dates on existing
 * compliance_deadlines rows and to keep the matching filing_jobs in
 * step, so the agent never works from a date it made up.
 *
 *   MCS-150: 49 CFR 390.19T(b)(2)-(3) (biennial schedule by USDOT digits).
 *   IRP:     renewal is due when the apportioned registration (cab card)
 *            expires; the expiration date is printed on the cab card, so
 *            it is taken from the carrier's registration document.
 *   UCR:     registration for year N opens Oct 1 of N-1 and is due by
 *            Dec 31 of N-1 (plan.ucr.gov); the job is labelled N.
 */

import { mcs150DueDateForUsdot } from "@/lib/compliance-deadlines";
import { OPEN_WINDOW_DAYS, unresolvedFlags, type FilingJob, type FilingJobType } from "./types";

export const RULE_CITATIONS: Record<FilingJobType, string> = {
  IFTA: "IFTA Articles of Agreement: quarterly return due the last day of the month after the quarter ends",
  IRP: "IRP renewal: due by the expiration date on the current apportioned cab card (set by the base jurisdiction)",
  FORM_2290: "IRS Form 2290 instructions: due the last day of the month after the month of first use (July first use = Aug 31)",
  UCR: "UCR Plan (plan.ucr.gov): registration year N opens Oct 1 and is due Dec 31 of year N-1",
  MCS_150: "49 CFR 390.19T(b)(2)-(3): biennial update by the last day of the month set by the USDOT number's last digit, in odd or even years by the next-to-last digit",
  BOC_3: "49 CFR 366: process agent designation, one-time while authority is held",
};

function toDateStr(d: Date): string {
  return d.toISOString().split("T")[0];
}

function parseDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00Z`);
}

/**
 * UCR registration year for a deadline due date. Registration for year
 * N is due by Dec 31 of N-1, so the registration year is the year of the
 * day after the due date (2026-12-31 -> 2027). A late filing dated in
 * January keeps its own year (2027-01-15 -> 2027).
 */
export function ucrRegistrationYearForDueDate(dueDate: string): number {
  const next = parseDate(dueDate);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.getUTCFullYear();
}

/**
 * Is `dueDate` a date 49 CFR 390.19T(b) allows for this USDOT number?
 * Valid = last day of the digit's month, in a year of the right parity.
 * Returns null when the USDOT number is missing or not numeric (we
 * cannot tell).
 */
export function isValidMcs150DueDate(usdot: string | null | undefined, dueDate: string): boolean | null {
  const digits = (usdot || "").replace(/\D/g, "");
  if (!digits) return null;
  const last = Number(digits[digits.length - 1]);
  const nextToLast = digits.length > 1 ? Number(digits[digits.length - 2]) : 0;
  const month = last === 0 ? 10 : last;
  const due = parseDate(dueDate);
  const year = due.getUTCFullYear();
  const lastDay = new Date(Date.UTC(year, month, 0));
  return year % 2 === nextToLast % 2 && toDateStr(lastDay) === dueDate;
}

export interface DateCorrection {
  dueDate: string;
  reason: string;
}

/**
 * MCS-150 correction: when an open mcs150 deadline holds a date that
 * 49 CFR 390.19T(b) does not allow for the company's USDOT number (the
 * old Dec 31 template placeholder is never valid: the schedule only
 * uses January through October), return the next valid date on or after
 * `now`. Returns null when the date is already valid or the USDOT number
 * is unknown.
 *
 * Limitation: without FMCSA's record of the last update, a carrier that
 * missed an earlier biennial date cannot be detected here.
 */
export function mcs150Correction(
  usdot: string | null | undefined,
  currentDueDate: string,
  now: Date,
): DateCorrection | null {
  const valid = isValidMcs150DueDate(usdot, currentDueDate);
  if (valid !== false) return null;
  const next = mcs150DueDateForUsdot(usdot, now);
  if (!next) return null;
  const dueDate = toDateStr(next);
  if (dueDate === currentDueDate) return null;
  return {
    dueDate,
    reason: `MCS-150 date corrected from ${currentDueDate} to ${dueDate} from USDOT ${String(usdot).trim()} per 49 CFR 390.19T(b).`,
  };
}

export interface RegistrationDoc {
  file_type: string;
  expiration_date?: string | null;
}

/**
 * IRP renewal date from the carrier's registration documents: the
 * earliest cab-card expiration on or after today. Expired documents are
 * ignored (they are usually last year's cab card); with no current
 * document there is no evidence, so no date is returned.
 */
export function irpDueDateFromRegistrations(docs: RegistrationDoc[], now: Date): string | null {
  const today = toDateStr(now);
  const dates = docs
    .filter((d) => d.file_type === "registration" && d.expiration_date)
    .map((d) => String(d.expiration_date).slice(0, 10))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= today)
    .sort();
  return dates[0] ?? null;
}

export function irpCorrection(
  docs: RegistrationDoc[],
  currentDueDate: string,
  now: Date,
): DateCorrection | null {
  const dueDate = irpDueDateFromRegistrations(docs, now);
  if (!dueDate || dueDate === currentDueDate) return null;
  return {
    dueDate,
    reason: `IRP renewal date set to ${dueDate}, the expiration date on the registration (cab card) in the document hub (was ${currentDueDate}).`,
  };
}

/** compliance_deadlines status for a due date, same thresholds as generateStandardDeadlines. */
export function deadlineStatusFor(dueDate: string, now: Date): "upcoming" | "due_soon" | "overdue" {
  const days = Math.ceil((parseDate(dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (days <= 0) return "overdue";
  if (days <= 14) return "due_soon";
  return "upcoming";
}

// --- Keeping filing jobs in step with their deadline ---

/** Statuses no human has acted on and no draft is waiting in. */
const UNTOUCHED: FilingJob["status"][] = ["upcoming", "data_needed", "escalated"];

/** Draft exists but the customer has not approved it yet. */
const DRAFTED_NOT_APPROVED: FilingJob["status"][] = ["drafted", "flagged", "awaiting_approval"];

export type JobReconciliation =
  | { action: "none" }
  | { action: "withdraw"; reason: string }
  | { action: "update"; period: string; dueDate: string; redraft: boolean; reason: string };

/**
 * Decide what to do with an existing job when its deadline's period or
 * due date no longer matches (a corrected date, or the UCR period label
 * fix). Approved / submitted / confirmed jobs are never changed: a
 * person has acted on them.
 *
 * - Untouched job, new date outside the open window and nothing asked
 *   yet (status upcoming): withdraw it; generation reopens it on time.
 * - Untouched job otherwise: update period and due date in place (keeps
 *   its history and any pending outbox draft linked to it).
 * - Drafted but not approved: update and send it back for a fresh draft
 *   (redraft), because the draft was built for the old period.
 */
export function reconcileJob(
  job: Pick<FilingJob, "status" | "period" | "due_date" | "filing_type" | "asks_count">,
  target: { period: string; dueDate: string },
  now: Date,
): JobReconciliation {
  if (job.period === target.period && job.due_date === target.dueDate) return { action: "none" };

  const what = `${job.period} due ${job.due_date} -> ${target.period} due ${target.dueDate}`;

  if (UNTOUCHED.includes(job.status)) {
    const due = parseDate(target.dueDate);
    const daysUntil = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (job.status === "upcoming" && job.asks_count === 0 && daysUntil > OPEN_WINDOW_DAYS[job.filing_type]) {
      return {
        action: "withdraw",
        reason: `Job withdrawn: its deadline moved (${what}), outside the ${OPEN_WINDOW_DAYS[job.filing_type]}-day window. It will reopen on time.`,
      };
    }
    return { action: "update", period: target.period, dueDate: target.dueDate, redraft: false, reason: `Job updated to match its deadline (${what}).` };
  }

  if (DRAFTED_NOT_APPROVED.includes(job.status)) {
    return {
      action: "update",
      period: target.period,
      dueDate: target.dueDate,
      redraft: true,
      reason: `Draft withdrawn before approval and will be prepared again: its deadline changed (${what}).`,
    };
  }

  return { action: "none" };
}

/** Marker stored on UCR drafts priced from the published fee table. */
export const UCR_FEE_SOURCE = "plan.ucr.gov/fee-brackets";

/**
 * UCR drafts built before the fee-table fix carry an unpublished amount.
 * Drafts not yet approved are prepared again; approved ones get a flag
 * for a person to check (never changed silently).
 */
export function ucrDraftFeeIsStale(job: Pick<FilingJob, "filing_type" | "draft_payload">): boolean {
  if (job.filing_type !== "UCR" || !job.draft_payload) return false;
  const computed = (job.draft_payload as { computed?: { feeSource?: string } }).computed;
  return computed?.feeSource !== UCR_FEE_SOURCE;
}

// --- Approval ---

/**
 * What a finished draft becomes on the next run. Founder decision D1:
 * the customer approves every filing. Neither the agent nor staff ever
 * approve, so this always returns awaiting_approval, whatever any
 * per-company setting says. Only the customer's approve action
 * (POST /api/agent/jobs, scoped to the caller's company) sets approved.
 */
export function promoteDraft(
  job: Pick<FilingJob, "status" | "flags">,
): { status: "awaiting_approval"; message: string } | null {
  if (job.status !== "drafted" && job.status !== "flagged") return null;
  const open = unresolvedFlags(job).length;
  return {
    status: "awaiting_approval",
    message:
      open > 0
        ? `Draft ready with ${open} unresolved flag${open === 1 ? "" : "s"}. Awaiting customer approval.`
        : "Draft ready. Awaiting customer approval.",
  };
}
