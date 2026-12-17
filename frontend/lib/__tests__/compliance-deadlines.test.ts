import { describe, expect, it } from "vitest";
import {
  daysUntilDue,
  generateStandardDeadlines,
  getDeadlinePriority,
  getNextRecurrence,
  nextIftaFiling,
  statusForDueDate,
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
