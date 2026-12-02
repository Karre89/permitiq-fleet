/**
 * Compliance Agent — shared types and constants.
 *
 * The agent is a deterministic state machine over filing_jobs:
 *
 *   upcoming -> data_needed -> drafted / flagged -> awaiting_approval
 *     -> approved -> submitted -> confirmed
 *   data_needed -> escalated (asks exhausted / no contact email)
 *   escalated -> drafted / flagged (if the data later shows up)
 *
 * drafted/flagged are resting states for one run: on the NEXT run they
 * are promoted to awaiting_approval (or straight to approved when the
 * company's approval_mode is 'flagged_only' and no flag is unresolved).
 */

import type {
  AgentFlag,
  FilingJob,
  FilingJobStatus,
  FilingJobType,
} from "@/lib/supabase";

export type {
  AgentFlag,
  FilingJob,
  FilingJobStatus,
  FilingJobType,
};

export const JOB_STATUSES: FilingJobStatus[] = [
  "upcoming",
  "data_needed",
  "drafted",
  "flagged",
  "awaiting_approval",
  "approved",
  "submitted",
  "confirmed",
  "escalated",
];

export const FILING_TYPE_LABELS: Record<FilingJobType, string> = {
  IFTA: "IFTA Quarterly Return",
  IRP: "IRP Renewal",
  FORM_2290: "Form 2290 (HVUT)",
  UCR: "UCR Registration",
  MCS_150: "MCS-150 Biennial Update",
  BOC_3: "BOC-3 Process Agent",
};

export const FILING_TYPE_SHORT: Record<FilingJobType, string> = {
  IFTA: "IFTA",
  IRP: "IRP",
  FORM_2290: "2290",
  UCR: "UCR",
  MCS_150: "MCS-150",
  BOC_3: "BOC-3",
};

/** Statuses the runner still works on. */
export const OPEN_STATUSES: FilingJobStatus[] = [
  "upcoming",
  "data_needed",
  "drafted",
  "flagged",
  "escalated",
];

/** Max data-request emails per job before the job escalates. */
export const MAX_ASKS = 3;

/** Minimum gap between two data-request emails for the same job. */
export const ASK_INTERVAL_DAYS = 3;

/** Days before the due date at which a job is opened, per filing type. */
export const OPEN_WINDOW_DAYS: Record<FilingJobType, number> = {
  IFTA: 45,
  IRP: 60,
  FORM_2290: 60,
  UCR: 60,
  MCS_150: 60,
  BOC_3: 30,
};

/** Unresolved flags on a job (flags are stored as JSONB on the job). */
export function unresolvedFlags(job: Pick<FilingJob, "flags">): AgentFlag[] {
  return (job.flags || []).filter((f) => !f.resolved_at);
}

export function makeFlag(
  kind: string,
  message: string,
  severity: AgentFlag["severity"],
  now: Date,
): AgentFlag {
  return {
    kind,
    message,
    severity,
    created_at: now.toISOString(),
    resolved_at: null,
  };
}
