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

function getCurrentQuarter(date: Date): { quarter: number; year: number } {
  const month = date.getMonth(); // 0-indexed
  if (month < 3) return { quarter: 1, year: date.getFullYear() };
  if (month < 6) return { quarter: 2, year: date.getFullYear() };
  if (month < 9) return { quarter: 3, year: date.getFullYear() };
  return { quarter: 4, year: date.getFullYear() };
}

function getNextIftaDueDate(ref?: Date): Date {
  const now = ref || new Date();
  const { quarter, year } = getCurrentQuarter(now);
  const dueDate = getIftaDueDate(quarter, year);

  // If we're past the due date for this quarter, get next quarter
  if (now > dueDate) {
    const nextQ = quarter === 4 ? 1 : quarter + 1;
    const nextY = quarter === 4 ? year + 1 : year;
    return getIftaDueDate(nextQ, nextY);
  }
  return dueDate;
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
      return now > dec31 ? new Date(year + 1, 11, 31) : dec31;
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
      return now > dec31 ? new Date(year + 1, 11, 31) : dec31;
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
      return now > aug31 ? new Date(year + 1, 7, 31) : aug31;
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
      return now > dec31 ? new Date(year + 2, 11, 31) : dec31;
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
      return now > dec31 ? new Date(year + 1, 11, 31) : dec31;
    },
  },
];

/**
 * Generate all standard deadlines for a new company.
 * Called when a company first sets up compliance tracking.
 */
export function generateStandardDeadlines(companyId: string): Array<{
  company_id: string;
  deadline_type: string;
  title: string;
  description: string;
  due_date: string;
  recurrence: string;
  status: string;
}> {
  const now = new Date();

  return DEADLINE_TEMPLATES
    .filter(t => t.type !== "boc3") // Skip one-time filings in auto-generation
    .map(template => {
      const dueDate = template.getNextDueDate(now);
      const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      let status = "upcoming";
      if (daysUntil <= 0) status = "overdue";
      else if (daysUntil <= 14) status = "due_soon";

      return {
        company_id: companyId,
        deadline_type: template.type,
        title: template.title,
        description: template.description,
        due_date: dueDate.toISOString().split("T")[0],
        recurrence: template.recurrence,
        status,
      };
    });
}

/**
 * Get the next occurrence of a recurring deadline after it's completed.
 */
export function getNextRecurrence(deadlineType: string, currentDueDate: string): string | null {
  const template = DEADLINE_TEMPLATES.find(t => t.type === deadlineType);
  if (!template || template.recurrence === "one_time") return null;

  const current = new Date(currentDueDate);

  if (template.recurrence === "quarterly") {
    // Move to next quarter
    const nextRef = new Date(current.getTime() + 1000 * 60 * 60 * 24); // day after due
    return template.getNextDueDate(nextRef).toISOString().split("T")[0];
  }

  if (template.recurrence === "annual") {
    return new Date(current.getFullYear() + 1, current.getMonth(), current.getDate())
      .toISOString().split("T")[0];
  }

  if (template.recurrence === "biennial") {
    return new Date(current.getFullYear() + 2, current.getMonth(), current.getDate())
      .toISOString().split("T")[0];
  }

  return null;
}

/**
 * Priority label and color based on days remaining
 */
export function getDeadlinePriority(dueDate: string): {
  label: string;
  color: string;
  daysRemaining: number;
} {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const daysRemaining = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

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
