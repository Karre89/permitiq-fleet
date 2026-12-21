import { describe, expect, it } from "vitest";
import {
  daysUntilDue,
  generateStandardDeadlines,
  getDeadlinePriority,
  getNextRecurrence,
  nextIftaCopy,
  nextIftaFiling,
  statusForDueDate,
  toDateKey,
  ucrSmallFleetFeeText,
} from "@/lib/compliance-deadlines";

// Local noon on Dec 17, 2026 (the QA walk date).
const NOW = new Date(2026, 11, 17, 12, 0, 0);

describe("daysUntilDue", () => {
  it("counts calendar days, not UTC offsets", () => {
    expect(daysUntilDue("2026-12-31", NOW)).toBe(14);
    expect(daysUntilDue("2026-12-17", NOW)).toBe(0);
    expect(daysUntilDue("2026-12-16", NOW)).toBe(-1);
    expect(daysUntilDue("2027-01-31", NOW)).toBe(45);
  });

  it("is the same late in the evening", () => {
    const lateEvening = new Date(2026, 11, 17, 23, 30, 0);
    expect(daysUntilDue("2026-12-31", lateEvening)).toBe(14);
  });
});

describe("getDeadlinePriority", () => {
  it("labels a 14-day deadline Soon, not On Track", () => {
    expect(getDeadlinePriority("2026-12-31", NOW)).toMatchObject({ label: "Soon", daysRemaining: 14 });
    expect(getDeadlinePriority("2027-01-31", NOW)).toMatchObject({ label: "On Track", daysRemaining: 45 });
  });
});

describe("statusForDueDate", () => {
  it("matches the 14-day due_soon threshold", () => {
    expect(statusForDueDate("2026-12-31", NOW)).toBe("due_soon");
    expect(statusForDueDate("2027-01-01", NOW)).toBe("upcoming");
    expect(statusForDueDate("2026-12-16", NOW)).toBe("overdue");
  });
});

describe("generateStandardDeadlines", () => {
  it("dates MCS-150 from the USDOT number and invents no drug-test date", () => {
    // USDOT 9999999: last digit 9 = September, next-to-last 9 = odd years.
    const rows = generateStandardDeadlines("c1", { usdot: "9999999", now: NOW });
    const byType = Object.fromEntries(rows.map((r) => [r.deadline_type, r]));
    expect(Object.keys(byType).sort()).toEqual(["2290", "ifta", "irp", "mcs150", "ucr"]);
    expect(byType.mcs150.due_date).toBe("2027-09-30");
    expect(byType.ifta.due_date).toBe("2027-01-31");
    expect(byType.irp.due_date).toBe("2026-12-31");
    expect(byType.irp.status).toBe("due_soon");
    expect(byType.ifta.status).toBe("upcoming");
  });

  it("leaves MCS-150 out without a USDOT number", () => {
    const rows = generateStandardDeadlines("c1", { now: NOW });
    expect(rows.map((r) => r.deadline_type)).not.toContain("mcs150");
  });

  it("exactly two deadlines fall within 30 days on the QA date", () => {
    const rows = generateStandardDeadlines("c1", { usdot: "9999999", now: NOW });
    const within30 = rows.filter((r) => daysUntilDue(r.due_date, NOW) <= 30).map((r) => r.deadline_type);
    expect(within30.sort()).toEqual(["irp", "ucr"]);
  });
});

describe("getNextRecurrence", () => {
  it("rolls an annual deadline forward exactly one year", () => {
    expect(getNextRecurrence("irp", "2026-12-31")).toBe("2027-12-31");
    expect(getNextRecurrence("mcs150", "2027-09-30")).toBe("2029-09-30");
  });

  it("keeps MCS-150 on the last day of February across leap years", () => {
    // USDOT 3685562: February, even years.
    expect(getNextRecurrence("mcs150", "2028-02-29")).toBe("2030-02-28");
    expect(getNextRecurrence("mcs150", "2026-02-28")).toBe("2028-02-29");
  });

  it("never spills an annual date into the next month", () => {
    expect(getNextRecurrence("2290", "2028-02-29")).toBe("2029-02-28");
    expect(getNextRecurrence("2290", "2027-02-28")).toBe("2028-02-28");
  });

  it("moves IFTA to the next quarter", () => {
    expect(getNextRecurrence("ifta", "2027-01-31")).toBe("2027-04-30");
  });
});

describe("nextIftaFiling", () => {
  it("names the quarter and due date that are next", () => {
    const next = nextIftaFiling(NOW);
    expect(next.quarter).toBe(4);
    expect(next.year).toBe(2026);
    expect(next.dueDate.getMonth()).toBe(0);
    expect(next.dueDate.getDate()).toBe(31);
    expect(nextIftaFiling(new Date(2027, 1, 15)).quarter).toBe(1);
  });
});

describe("IFTA next due date (banner and seeding)", () => {
  const due = (y: number, m: number, d: number, h = 12) => {
    const n = nextIftaFiling(new Date(y, m - 1, d, h));
    return `${n.year}-Q${n.quarter} ${toDateKey(n.dueDate)}`;
  };

  it("picks the earliest due date on or after today in each quarter", () => {
    expect(due(2027, 1, 10)).toBe("2026-Q4 2027-01-31");
    expect(due(2027, 2, 1)).toBe("2027-Q1 2027-04-30");
    expect(due(2027, 5, 15)).toBe("2027-Q2 2027-07-31");
    expect(due(2027, 8, 20)).toBe("2027-Q3 2027-10-31");
    expect(due(2027, 10, 15)).toBe("2027-Q3 2027-10-31");
    expect(due(2027, 11, 5)).toBe("2027-Q4 2028-01-31");
  });

  it("counts the due day itself, at any time of day", () => {
    expect(due(2027, 1, 31, 23)).toBe("2026-Q4 2027-01-31");
    expect(due(2027, 4, 30, 23)).toBe("2027-Q1 2027-04-30");
    expect(due(2027, 7, 31, 23)).toBe("2027-Q2 2027-07-31");
    expect(due(2027, 10, 31, 23)).toBe("2027-Q3 2027-10-31");
  });

  it("moves on the day after each due date", () => {
    expect(due(2027, 2, 1, 0)).toBe("2027-Q1 2027-04-30");
    expect(due(2027, 5, 1, 0)).toBe("2027-Q2 2027-07-31");
    expect(due(2027, 8, 1, 0)).toBe("2027-Q3 2027-10-31");
    expect(due(2027, 11, 1, 0)).toBe("2027-Q4 2028-01-31");
  });

  it("seeding uses the same date", () => {
    const rows = generateStandardDeadlines("c1", { usdot: "1234567", now: new Date(2027, 9, 15, 12) });
    expect(rows.find((r) => r.deadline_type === "ifta")?.due_date).toBe("2027-10-31");
  });

  it("annual templates keep the due day itself", () => {
    const rows = generateStandardDeadlines("c1", { usdot: "1234567", now: new Date(2026, 11, 31, 18) });
    expect(rows.find((r) => r.deadline_type === "irp")?.due_date).toBe("2026-12-31");
    expect(rows.find((r) => r.deadline_type === "ucr")?.status).toBe("due_soon");
  });
});

describe("public-site IFTA and UCR wording", () => {
  it("names the next return, its quarter end and due date", () => {
    expect(nextIftaCopy(new Date(2026, 11, 17, 12))).toEqual({
      label: "Q4 2026",
      quarterEnd: "December 31",
      due: "January 31, 2027",
      quarterClosed: false,
    });
  });

  it("says the quarter has closed between quarter end and due date", () => {
    expect(nextIftaCopy(new Date(2027, 0, 10, 12))).toMatchObject({ label: "Q4 2026", quarterClosed: true });
  });

  it("moves on after Jan 31", () => {
    expect(nextIftaCopy(new Date(2027, 1, 1, 9))).toMatchObject({
      label: "Q1 2027",
      quarterEnd: "March 31",
      due: "April 30, 2027",
      quarterClosed: false,
    });
  });

  it("shows only current and later UCR fee years", () => {
    expect(ucrSmallFleetFeeText(new Date(2026, 11, 17))).toBe("0–2 trucks pay $46 for 2026 and $55 for 2027");
    expect(ucrSmallFleetFeeText(new Date(2027, 2, 1))).toBe("0–2 trucks pay $55 for 2027");
    expect(ucrSmallFleetFeeText(new Date(2028, 0, 5))).toContain("ucr.gov");
  });
});
