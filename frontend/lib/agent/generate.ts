/**
 * Compliance Agent — job generation (pure functions).
 *
 * The canonical obligation source in this codebase is the
 * `compliance_deadlines` table (migration 007), seeded from
 * lib/compliance-deadlines.ts templates. The agent derives filing
 * jobs from those deadline rows — it does not keep its own calendar.
 *
 * deadline_type -> filing_type mapping:
 *   ifta -> IFTA, irp -> IRP, 2290 -> FORM_2290, ucr -> UCR,
 *   mcs150 -> MCS_150, boc3 -> BOC_3
 *
 * BOC-3 is a one-time filing that every carrier with operating
 * authority already has on file with FMCSA, so it is NOT in the
 * standard deadline set (generateStandardDeadlines skips it). A BOC_3
 * job opens only when a boc3 deadline has been added explicitly for
 * the company (e.g. a new-authority carrier), with period "initial".
 */

import type { ComplianceDeadline } from "@/lib/supabase";
import { ucrRegistrationYearForDueDate } from "./rules";
import { OPEN_WINDOW_DAYS, type FilingJobType } from "./types";

export interface JobCandidate {
  filingType: FilingJobType;
  /** e.g. "2026-Q1" (IFTA), "2026" (annual/biennial), "initial" (BOC-3) */
  period: string;
  dueDate: string; // YYYY-MM-DD
  truckId: string | null;
  deadlineId: string | null;
}

const DEADLINE_TYPE_TO_FILING: Record<string, FilingJobType> = {
  ifta: "IFTA",
  irp: "IRP",
  "2290": "FORM_2290",
  ucr: "UCR",
  mcs150: "MCS_150",
  boc3: "BOC_3",
};

/**
 * IFTA period for a deadline due date. IFTA due dates are the last day
 * of the month after the quarter ends (Apr 30 / Jul 31 / Oct 31 /
 * Jan 31), so the filing quarter is the quarter containing
 * (due date minus one month).
 */
export function iftaPeriodForDueDate(dueDate: string): { period: string; quarter: number; year: number } {
  const due = new Date(`${dueDate}T00:00:00Z`);
  const ref = new Date(Date.UTC(due.getUTCFullYear(), due.getUTCMonth() - 1, 15));
  const year = ref.getUTCFullYear();
  const quarter = Math.floor(ref.getUTCMonth() / 3) + 1;
  return { period: `${year}-Q${quarter}`, quarter, year };
}

/** Parse an IFTA period label ("2026-Q1") back into quarter/year. */
export function parseIftaPeriod(period: string): { quarter: number; year: number } | null {
  const m = /^(\d{4})-Q([1-4])$/.exec(period);
  if (!m) return null;
  return { year: Number(m[1]), quarter: Number(m[2]) };
}

/** The IFTA period immediately before the given one. */
export function priorIftaPeriod(period: string): string | null {
  const parsed = parseIftaPeriod(period);
  if (!parsed) return null;
  const { quarter, year } = parsed;
  return quarter === 1 ? `${year - 1}-Q4` : `${year}-Q${quarter - 1}`;
}

/** Period label for a deadline of the given filing type. */
export function periodForDeadline(filingType: FilingJobType, dueDate: string): string {
  if (filingType === "IFTA") return iftaPeriodForDueDate(dueDate).period;
  // One-time filing: one job per company, matching the runner's cleanup.
  if (filingType === "BOC_3") return "initial";
  // UCR is labelled by registration year: the Dec 31, 2026 deadline is
  // the 2027 registration (see rules.ts).
  if (filingType === "UCR") return String(ucrRegistrationYearForDueDate(dueDate));
  // Other annual and biennial filings are identified by their due year.
  return dueDate.slice(0, 4);
}

/**
 * Should a job be opened for this deadline today?
 * Yes when the due date is inside the type's open window, or past due.
 */
export function isWithinOpenWindow(filingType: FilingJobType, dueDate: string, now: Date): boolean {
  const due = new Date(`${dueDate}T00:00:00Z`);
  const daysUntil = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return daysUntil <= OPEN_WINDOW_DAYS[filingType];
}

/**
 * Map a compliance_deadlines row to a job candidate, or null when the
 * deadline is not agent-managed (custom types, drug_test) or is
 * already completed/dismissed.
 */
export function candidateFromDeadline(
  deadline: ComplianceDeadline,
  now: Date,
): JobCandidate | null {
  if (deadline.status === "completed" || deadline.status === "dismissed") {
    return null;
  }
  const filingType = DEADLINE_TYPE_TO_FILING[deadline.deadline_type];
  if (!filingType) return null;
  if (!isWithinOpenWindow(filingType, deadline.due_date, now)) return null;

  return {
    filingType,
    period: periodForDeadline(filingType, deadline.due_date),
    dueDate: deadline.due_date,
    truckId: deadline.truck_id ?? null,
    deadlineId: deadline.id,
  };
}
