/**
 * Compliance Deadline Engine
 *
 * Standard federal/state trucking compliance deadlines.
 * These are the filings that keep a carrier legal.
 */

export interface DeadlineTemplate {
  type: string;
  title: string;
  description: string;
  recurrence: "quarterly" | "annual" | "biennial" | "one_time";
  /** Function to compute the next due date from a reference date */
  getNextDueDate: (referenceDate?: Date) => Date;
}

export interface ComplianceDeadline {
  id: string;
  company_id: string;
  deadline_type: string;
  title: string;
  description?: string;
  due_date: string;
  recurrence: string;
  status: string;
  truck_id?: string;
  filing_id?: string;
  notified_30d: boolean;
  notified_14d: boolean;
  notified_7d: boolean;
  notified_1d: boolean;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

// --- IFTA quarterly due dates ---
// Q1 (Jan-Mar) due April 30
// Q2 (Apr-Jun) due July 31
// Q3 (Jul-Sep) due October 31
// Q4 (Oct-Dec) due January 31 of next year

function getIftaDueDate(quarter: number, year: number): Date {
  switch (quarter) {
    case 1: return new Date(year, 3, 30);   // April 30
    case 2: return new Date(year, 6, 31);   // July 31
    case 3: return new Date(year, 9, 31);   // October 31
    case 4: return new Date(year + 1, 0, 31); // January 31 next year
    default: return new Date(year, 3, 30);
  }
}

/**
 * Earliest IFTA return due on or after the calendar day of `ref`, with
 * the quarter it covers. Due dates are Jan 31 (Q4 of the prior year),
 * Apr 30 (Q1), Jul 31 (Q2) and Oct 31 (Q3). A return due today counts
 * as next (compared by calendar day, not time of day).
 */
function nextIftaReturn(ref?: Date): { quarter: number; year: number; dueDate: Date } {
  const now = ref || new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const candidates: { quarter: number; year: number; dueDate: Date }[] = [];
  for (const year of [now.getFullYear() - 1, now.getFullYear()]) {
    for (const quarter of [1, 2, 3, 4]) {
      candidates.push({ quarter, year, dueDate: getIftaDueDate(quarter, year) });
    }
  }
  candidates.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  // The last candidate (Q4 of this year, due Jan 31 next year) is always
  // on or after today, so find() never returns undefined.
  return candidates.find((c) => c.dueDate.getTime() >= today.getTime())!;
}

function getNextIftaDueDate(ref?: Date): Date {
  return nextIftaReturn(ref).dueDate;
}

/**
 * The next IFTA quarterly return that is due on or after `ref`: which
 * quarter it covers and its due date. Used by the public site so the
 * "next IFTA due" banner never goes stale.
 */
export function nextIftaFiling(ref: Date = new Date()): { quarter: number; year: number; dueDate: Date } {
  return nextIftaReturn(ref);
}

const LONG_DATE: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", year: "numeric" };
const MONTH_DAY: Intl.DateTimeFormatOptions = { month: "long", day: "numeric" };

/** Last day of an IFTA quarter: Mar 31, Jun 30, Sep 30, Dec 31. */
export function iftaQuarterEnd(quarter: number, year: number): Date {
  return new Date(year, quarter * 3, 0);
}

/**
 * Public-site wording for the next IFTA return, computed from the date so
 * copy never goes stale. Example on Dec 17, 2026:
 *   label "Q4 2026", quarterEnd "December 31", due "January 31, 2027",
 *   quarterClosed false.
 */
export function nextIftaCopy(ref: Date = new Date()): {
  label: string;
  quarterEnd: string;
  due: string;
  quarterClosed: boolean;
} {
  const next = nextIftaFiling(ref);
  const end = iftaQuarterEnd(next.quarter, next.year);
  return {
    label: `Q${next.quarter} ${next.year}`,
    quarterEnd: end.toLocaleDateString("en-US", MONTH_DAY),
    due: next.dueDate.toLocaleDateString("en-US", LONG_DATE),
    quarterClosed: isPastDay(ref, end),
  };
}

/**
 * UCR fee for the smallest bracket (0 to 2 power units), by registration
 * year. Values carried over from the existing site copy; confirm each new
 * year's fee at ucr.gov before adding it.
 */
export const UCR_SMALL_FLEET_FEES: { year: number; fee: number }[] = [
  { year: 2026, fee: 46 },
  { year: 2027, fee: 55 },
];

/**
 * Fee sentence for the current and later registration years only, so a
 * past year's fee is never shown as current. Falls back to a pointer to
 * ucr.gov when no listed year is current.
 */
export function ucrSmallFleetFeeText(ref: Date = new Date()): string {
  const current = UCR_SMALL_FLEET_FEES.filter((f) => f.year >= ref.getFullYear());
  if (current.length === 0) {
    return "The fee is set each year by fleet size; ucr.gov lists the current amount";
  }
  const parts = current.map((f) => `$${f.fee} for ${f.year}`);
  return `0–2 trucks pay ${parts.join(" and ")}`;
}

/** True when the calendar day of `now` is after `day` (time of day ignored). */
function isPastDay(now: Date, day: Date): boolean {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return today.getTime() > new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
}

// --- Standard deadline templates ---

export const DEADLINE_TEMPLATES: DeadlineTemplate[] = [
  {
    type: "ifta",
    title: "IFTA Quarterly Return",
    description: "International Fuel Tax Agreement quarterly return filing. Reports miles driven and fuel purchased in each jurisdiction.",
    recurrence: "quarterly",
    getNextDueDate: getNextIftaDueDate,
  },
  {
    type: "irp",
    title: "IRP Annual Renewal",
    description: "International Registration Plan annual cab card renewal. Required for interstate commercial vehicles.",
    recurrence: "annual",
    getNextDueDate: (ref?: Date) => {
      // IRP renewal varies by base state, default to Dec 31
      const now = ref || new Date();
      const year = now.getFullYear();
      const dec31 = new Date(year, 11, 31);
      return isPastDay(now, dec31) ? new Date(year + 1, 11, 31) : dec31;
    },
  },
  {
    type: "ucr",
    title: "UCR Annual Registration",
    description: "Unified Carrier Registration. Annual fee based on fleet size for interstate carriers.",
    recurrence: "annual",
    getNextDueDate: (ref?: Date) => {
      // UCR due December 31 each year
      const now = ref || new Date();
      const year = now.getFullYear();
      const dec31 = new Date(year, 11, 31);
      return isPastDay(now, dec31) ? new Date(year + 1, 11, 31) : dec31;
    },
  },
  {
    type: "2290",
    title: "Form 2290 (HVUT)",
    description: "Heavy Vehicle Use Tax. Annual filing for vehicles 55,000+ lbs. Tax year runs July 1 to June 30.",
    recurrence: "annual",
    getNextDueDate: (ref?: Date) => {
      // 2290 due August 31 each year
      const now = ref || new Date();
      const year = now.getFullYear();
      const aug31 = new Date(year, 7, 31);
      return isPastDay(now, aug31) ? new Date(year + 1, 7, 31) : aug31;
    },
  },
  {
    type: "mcs150",
    title: "MCS-150 Biennial Update",
    description: "FMCSA biennial update of motor carrier information. Required every 2 years based on USDOT number.",
    recurrence: "biennial",
    getNextDueDate: (ref?: Date) => {
      // Due based on USDOT last digit — simplified to next occurrence
      const now = ref || new Date();
      const year = now.getFullYear();
      const dec31 = new Date(year, 11, 31);
      return isPastDay(now, dec31) ? new Date(year + 2, 11, 31) : dec31;
    },
  },
  {
    type: "boc3",
    title: "BOC-3 Process Agent",
    description: "Designation of process agents in each state. Must remain active as long as authority is held.",
    recurrence: "one_time",
    getNextDueDate: () => {
      // BOC-3 is one-time but needs to remain active
      return new Date(9999, 11, 31);
    },
  },
  {
    type: "drug_test",
    title: "Drug & Alcohol Testing Program",
    description: "Annual random drug and alcohol testing requirements for CDL drivers per FMCSA regulations.",
    recurrence: "annual",
    getNextDueDate: (ref?: Date) => {
      const now = ref || new Date();
      const year = now.getFullYear();
      const dec31 = new Date(year, 11, 31);
      return isPastDay(now, dec31) ? new Date(year + 1, 11, 31) : dec31;
    },
  },
];

/** YYYY-MM-DD for a Date, using its local calendar day. */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Whole calendar days from today to a YYYY-MM-DD due date (negative when
 * past due). The due date is read as a calendar day, not as UTC
 * midnight, so US time zones do not count one day short.
 */
export function daysUntilDue(dueDate: string, now: Date = new Date()): number {
  const [y, m, d] = dueDate.slice(0, 10).split("-").map(Number);
  const due = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((due - today) / (1000 * 60 * 60 * 24));
}

/** compliance_deadlines status for a due date. */
export function statusForDueDate(dueDate: string, now: Date = new Date()): "upcoming" | "due_soon" | "overdue" {
  const days = daysUntilDue(dueDate, now);
  if (days < 0) return "overdue";
  if (days <= 14) return "due_soon";
  return "upcoming";
}

/**
 * Types seeded automatically for a new company. BOC-3 is one-time, and
 * the drug and alcohol program has no single federal due date, so
 * neither gets an invented date; both can still be added by hand.
 */
const AUTO_SEEDED_TYPES = new Set(["ifta", "irp", "ucr", "2290", "mcs150"]);

/**
 * Generate the standard deadlines for a new company.
 * MCS-150 uses the date derived from the USDOT number (49 CFR 390.19T);
 * without a USDOT number it is left out rather than given a guessed date.
 */
export function generateStandardDeadlines(
  companyId: string,
  opts: { usdot?: string | null; now?: Date } = {},
): Array<{
  company_id: string;
  deadline_type: string;
  title: string;
  description: string;
  due_date: string;
  recurrence: string;
  status: string;
}> {
  const now = opts.now ?? new Date();
  const mcs150Due = mcs150DueDateForUsdot(opts.usdot, now);

  return DEADLINE_TEMPLATES
    .filter(t => AUTO_SEEDED_TYPES.has(t.type))
    .filter(t => t.type !== "mcs150" || mcs150Due !== null)
    .map(template => {
      // mcs150DueDateForUsdot returns a UTC date; the templates return local dates.
      const dueDate = template.type === "mcs150" && mcs150Due
        ? mcs150Due.toISOString().slice(0, 10)
        : toDateKey(template.getNextDueDate(now));

      return {
        company_id: companyId,
        deadline_type: template.type,
        title: template.title,
        description: template.description,
        due_date: dueDate,
        recurrence: template.recurrence,
        status: statusForDueDate(dueDate, now),
      };
    });
}

/**
 * The same calendar day `years` later, without spilling into the next
 * month: Feb 29 in a year with no Feb 29 becomes Feb 28, not Mar 1.
 * With `keepMonthEnd`, a date on the last day of its month moves to the
 * last day of that month.
 */
function sameDayYearsLater(current: Date, years: number, keepMonthEnd: boolean): Date {
  const year = current.getFullYear() + years;
  const month = current.getMonth();
  const day = current.getDate();
  const lastDayThen = new Date(current.getFullYear(), month + 1, 0).getDate();
  const lastDayTarget = new Date(year, month + 1, 0).getDate();
  if (keepMonthEnd && day === lastDayThen) return new Date(year, month, lastDayTarget);
  return new Date(year, month, Math.min(day, lastDayTarget));
}

/**
 * Get the next occurrence of a recurring deadline after it's completed.
 */
export function getNextRecurrence(deadlineType: string, currentDueDate: string): string | null {
  const template = DEADLINE_TEMPLATES.find(t => t.type === deadlineType);
  if (!template || template.recurrence === "one_time") return null;

  // Read the due date as a local calendar day (not UTC midnight).
  const [y, m, d] = currentDueDate.slice(0, 10).split("-").map(Number);
  const current = new Date(y, m - 1, d);

  if (template.recurrence === "quarterly") {
    // Move to next quarter
    const nextRef = new Date(y, m - 1, d + 1); // day after due
    return toDateKey(template.getNextDueDate(nextRef));
  }

  if (template.recurrence === "annual") {
    return toDateKey(sameDayYearsLater(current, 1, false));
  }

  if (template.recurrence === "biennial") {
    // The only biennial deadline is MCS-150, which always falls on the
    // last day of a month (49 CFR 390.19T(b)), so a month-end date stays
    // month-end: 2026-02-28 -> 2028-02-29, 2028-02-29 -> 2030-02-28.
    return toDateKey(sameDayYearsLater(current, 2, true));
  }

  return null;
}

/**
 * Priority label and color based on days remaining
 */
export function getDeadlinePriority(dueDate: string, now: Date = new Date()): {
  label: string;
  color: string;
  daysRemaining: number;
} {
  const daysRemaining = daysUntilDue(dueDate, now);

  if (daysRemaining < 0) return { label: "Overdue", color: "red", daysRemaining };
  if (daysRemaining <= 7) return { label: "Urgent", color: "red", daysRemaining };
  if (daysRemaining <= 14) return { label: "Soon", color: "orange", daysRemaining };
  if (daysRemaining <= 30) return { label: "Upcoming", color: "yellow", daysRemaining };
  return { label: "On Track", color: "green", daysRemaining };
}

/** Deadline type display names and icons */
export const DEADLINE_TYPE_INFO: Record<string, { label: string; shortLabel: string }> = {
  ifta: { label: "IFTA Quarterly Return", shortLabel: "IFTA" },
  irp: { label: "IRP Annual Renewal", shortLabel: "IRP" },
  ucr: { label: "UCR Registration", shortLabel: "UCR" },
  "2290": { label: "Form 2290 (HVUT)", shortLabel: "2290" },
  mcs150: { label: "MCS-150 Update", shortLabel: "MCS-150" },
  boc3: { label: "BOC-3 Process Agent", shortLabel: "BOC-3" },
  drug_test: { label: "Drug & Alcohol Testing", shortLabel: "D&A" },
  custom: { label: "Custom Deadline", shortLabel: "Custom" },
};

/**
 * MCS-150 biennial update due date per 49 CFR 390.19T(b)(2)-(3): due by the last
 * day of the month given by the USDOT number's last digit (1 = January
 * ... 9 = September, 0 = October), in odd-numbered years when the
 * next-to-last digit is odd and even-numbered years when it is even.
 * Returns the next such date on or after `now`, or null when the USDOT
 * number is missing or not numeric.
 */
export function mcs150DueDateForUsdot(usdot: string | null | undefined, now: Date = new Date()): Date | null {
  const digits = (usdot || "").replace(/\D/g, "");
  if (!digits) return null;
  const last = Number(digits[digits.length - 1]);
  const nextToLast = digits.length > 1 ? Number(digits[digits.length - 2]) : 0;
  const month = last === 0 ? 10 : last; // 1-12 calendar month
  const parity = nextToLast % 2; // 1 = odd years, 0 = even years

  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  let year = now.getUTCFullYear();
  if (year % 2 !== parity) year += 1;
  // Last day of `month` in `year` (UTC): day 0 of the following month.
  let due = new Date(Date.UTC(year, month, 0));
  if (due < today) due = new Date(Date.UTC(year + 2, month, 0));
  return due;
}
