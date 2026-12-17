/**
 * Dashboard obligations: one list built from compliance_deadlines and
 * filings, so every dashboard widget reads the same numbers.
 *
 * Rules:
 * - An open deadline (not completed, not dismissed) is an obligation.
 *   Its own title is shown, so custom titles are preserved.
 * - A filing with an expiration date is an obligation unless an OPEN
 *   deadline already represents it: either linked by filing_id, or the
 *   same obligation type due within SAME_OBLIGATION_WINDOW_DAYS. A
 *   filing linked to a dismissed or completed deadline is still shown;
 *   dismissing a deadline must not hide the filing's own renewal date.
 * - Completed items are counted once: a completed deadline counts, and a
 *   filed filing counts only when it is neither linked to a completed
 *   deadline nor already shown as an open obligation.
 */
import { DEADLINE_TYPE_INFO, daysUntilDue } from "./compliance-deadlines";

export interface DeadlineRow {
  id: string;
  deadline_type: string;
  title: string | null;
  due_date: string;
  status: string;
  filing_id: string | null;
}

export interface FilingRow {
  id: string;
  filing_type: string;
  status: string;
  expiration_date: string | null;
}

export interface Obligation {
  id: string;
  label: string;
  dueDate: string; // YYYY-MM-DD
  days: number; // calendar days until due; negative when overdue
  href: string;
}

export interface ObligationSummary {
  list: Obligation[]; // soonest first
  open: number;
  dueSoon: number; // 0 to 30 days
  overdue: number;
  onTrack: number; // more than 30 days
  completed: number;
}

/** Same type due this close together is treated as one obligation. */
export const SAME_OBLIGATION_WINDOW_DAYS = 31;

/** filings.filing_type to compliance_deadlines.deadline_type, or null. */
export function deadlineTypeForFiling(filingType: string): string | null {
  const t = (filingType || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  switch (t) {
    case "IFTA": return "ifta";
    case "IRP": return "irp";
    case "UCR": return "ucr";
    case "HVUT":
    case "2290":
    case "FORM2290": return "2290";
    case "MCS150": return "mcs150";
    case "BOC3": return "boc3";
    default: return null;
  }
}

function isOpen(status: string): boolean {
  return status !== "completed" && status !== "dismissed";
}

export function buildObligations(
  deadlines: DeadlineRow[],
  filings: FilingRow[],
  now: Date = new Date(),
): ObligationSummary {
  const openDeadlines = deadlines.filter((d) => isOpen(d.status));
  const openLinkedFilingIds = new Set(openDeadlines.map((d) => d.filing_id).filter(Boolean));
  const completedLinkedFilingIds = new Set(
    deadlines.filter((d) => d.status === "completed").map((d) => d.filing_id).filter(Boolean),
  );

  const coveredByOpenDeadline = (f: FilingRow): boolean => {
    if (openLinkedFilingIds.has(f.id)) return true;
    const type = deadlineTypeForFiling(f.filing_type);
    if (!type || !f.expiration_date) return false;
    const exp = f.expiration_date.slice(0, 10);
    return openDeadlines.some(
      (d) =>
        d.deadline_type === type &&
        Math.abs(daysUntilDue(d.due_date, now) - daysUntilDue(exp, now)) <= SAME_OBLIGATION_WINDOW_DAYS,
    );
  };

  const filingObligations = filings.filter((f) => f.expiration_date && !coveredByOpenDeadline(f));
  const shownFilingIds = new Set(filingObligations.map((f) => f.id));

  const list: Obligation[] = [
    ...openDeadlines.map((d) => ({
      id: `deadline-${d.id}`,
      label: d.title?.trim() || DEADLINE_TYPE_INFO[d.deadline_type]?.label || d.deadline_type,
      dueDate: d.due_date.slice(0, 10),
      days: daysUntilDue(d.due_date, now),
      href: "/dashboard/deadlines",
    })),
    ...filingObligations.map((f) => ({
      id: `filing-${f.id}`,
      label: f.filing_type,
      dueDate: (f.expiration_date as string).slice(0, 10),
      days: daysUntilDue(f.expiration_date as string, now),
      href: `/dashboard/filings/${f.id}`,
    })),
  ].sort((x, y) => x.days - y.days || x.label.localeCompare(y.label));

  const completed =
    deadlines.filter((d) => d.status === "completed").length +
    filings.filter(
      (f) => f.status === "filed" && !completedLinkedFilingIds.has(f.id) && !shownFilingIds.has(f.id),
    ).length;

  return {
    list,
    open: list.length,
    dueSoon: list.filter((o) => o.days >= 0 && o.days <= 30).length,
    overdue: list.filter((o) => o.days < 0).length,
    onTrack: list.filter((o) => o.days > 30).length,
    completed,
  };
}
