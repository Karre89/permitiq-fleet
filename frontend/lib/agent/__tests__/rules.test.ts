import { describe, expect, it } from "vitest";
import {
  RULE_CITATIONS,
  deadlineStatusFor,
  irpCorrection,
  irpDueDateFromRegistrations,
  isValidMcs150DueDate,
  mcs150Correction,
  reconcileJob,
  ucrDraftFeeIsStale,
  ucrRegistrationYearForDueDate,
  UCR_FEE_SOURCE,
} from "../rules";
import { JOB_STATUSES } from "../types";

const NOW = new Date("2026-12-09T12:00:00Z");

describe("RULE_CITATIONS", () => {
  it("cites a source for every filing type", () => {
    for (const type of ["IFTA", "IRP", "FORM_2290", "UCR", "MCS_150", "BOC_3"] as const) {
      expect(RULE_CITATIONS[type].length).toBeGreaterThan(20);
    }
  });
});

describe("ucrRegistrationYearForDueDate", () => {
  it("labels the Dec 31 deadline with the following registration year", () => {
    expect(ucrRegistrationYearForDueDate("2026-12-31")).toBe(2027);
    expect(ucrRegistrationYearForDueDate("2025-12-31")).toBe(2026);
  });
  it("keeps the year for a date already inside the registration year", () => {
    expect(ucrRegistrationYearForDueDate("2027-01-15")).toBe(2027);
  });
});

describe("isValidMcs150DueDate (49 CFR 390.19T(b))", () => {
  it("accepts the last day of the digit's month in a year of the right parity", () => {
    expect(isValidMcs150DueDate("1234567", "2026-07-31")).toBe(true); // 7 = July, 6 = even years
    expect(isValidMcs150DueDate("1234510", "2027-10-31")).toBe(true); // 0 = October, 1 = odd years
    expect(isValidMcs150DueDate("1234502", "2028-02-29")).toBe(true); // leap-year February
  });
  it("rejects the wrong year parity, the wrong day, and the Dec 31 placeholder", () => {
    expect(isValidMcs150DueDate("1234567", "2027-07-31")).toBe(false);
    expect(isValidMcs150DueDate("1234567", "2026-07-30")).toBe(false);
    expect(isValidMcs150DueDate("1234567", "2026-12-31")).toBe(false);
  });
  it("returns null without a numeric USDOT number", () => {
    expect(isValidMcs150DueDate(null, "2026-12-31")).toBeNull();
    expect(isValidMcs150DueDate("", "2026-12-31")).toBeNull();
  });
});

describe("mcs150Correction", () => {
  it("replaces the Dec 31 placeholder with the next valid date", () => {
    // July in even years; 2026-07-31 has passed, so 2028-07-31.
    const fix = mcs150Correction("1234567", "2026-12-31", NOW);
    expect(fix?.dueDate).toBe("2028-07-31");
    expect(fix?.reason).toContain("390.19T");
  });
  it("uses the current cycle when it is still ahead", () => {
    expect(mcs150Correction("1234510", "2026-12-31", NOW)?.dueDate).toBe("2027-10-31");
  });
  it("leaves a valid date alone", () => {
    expect(mcs150Correction("1234510", "2027-10-31", NOW)).toBeNull();
  });
  it("does nothing when the USDOT number is unknown", () => {
    expect(mcs150Correction(null, "2026-12-31", NOW)).toBeNull();
  });
});

describe("irpDueDateFromRegistrations", () => {
  const docs = [
    { file_type: "registration", expiration_date: "2026-11-30" }, // expired: last year's cab card
    { file_type: "registration", expiration_date: "2027-03-31" },
    { file_type: "registration", expiration_date: "2027-02-28" },
    { file_type: "insurance", expiration_date: "2027-01-01" },
    { file_type: "registration", expiration_date: null },
  ];
  it("uses the earliest current cab-card expiration", () => {
    expect(irpDueDateFromRegistrations(docs, NOW)).toBe("2027-02-28");
  });
  it("returns null with no current registration document", () => {
    expect(irpDueDateFromRegistrations([], NOW)).toBeNull();
    expect(irpDueDateFromRegistrations([docs[0], docs[3]], NOW)).toBeNull();
  });
  it("irpCorrection only reports a change", () => {
    expect(irpCorrection(docs, "2026-12-31", NOW)?.dueDate).toBe("2027-02-28");
    expect(irpCorrection(docs, "2027-02-28", NOW)).toBeNull();
    expect(irpCorrection([], "2026-12-31", NOW)).toBeNull();
  });
});

describe("deadlineStatusFor", () => {
  it("matches the seeding thresholds", () => {
    expect(deadlineStatusFor("2026-12-01", NOW)).toBe("overdue");
    expect(deadlineStatusFor("2026-12-20", NOW)).toBe("due_soon");
    expect(deadlineStatusFor("2027-02-28", NOW)).toBe("upcoming");
  });
});

describe("reconcileJob", () => {
  const base = { filing_type: "UCR" as const, period: "2026", due_date: "2026-12-31", asks_count: 0 };
  const ucrTarget = { period: "2027", dueDate: "2026-12-31" };

  it("does nothing when the job already matches", () => {
    expect(reconcileJob({ ...base, status: "data_needed" }, { period: "2026", dueDate: "2026-12-31" }, NOW))
      .toEqual({ action: "none" });
  });
  it("relabels an untouched UCR job in place", () => {
    const r = reconcileJob({ ...base, status: "data_needed" }, ucrTarget, NOW);
    expect(r).toMatchObject({ action: "update", period: "2027", dueDate: "2026-12-31", redraft: false });
  });
  it("sends a draft that is not yet approved back for a fresh draft", () => {
    for (const status of ["drafted", "flagged", "awaiting_approval"] as const) {
      expect(reconcileJob({ ...base, status }, ucrTarget, NOW)).toMatchObject({ action: "update", redraft: true });
    }
  });
  it("never touches a job a person has acted on", () => {
    for (const status of ["approved", "submitted", "confirmed"] as const) {
      expect(reconcileJob({ ...base, status }, ucrTarget, NOW)).toEqual({ action: "none" });
    }
  });
  it("withdraws an untouched upcoming job whose date moved out of the open window", () => {
    const job = { filing_type: "MCS_150" as const, period: "2026", due_date: "2026-12-31", asks_count: 0, status: "upcoming" as const };
    expect(reconcileJob(job, { period: "2028", dueDate: "2028-07-31" }, NOW).action).toBe("withdraw");
  });
  it("keeps a job that has already asked the customer, updating its date", () => {
    const job = { filing_type: "MCS_150" as const, period: "2026", due_date: "2026-12-31", asks_count: 1, status: "data_needed" as const };
    expect(reconcileJob(job, { period: "2028", dueDate: "2028-07-31" }, NOW)).toMatchObject({ action: "update", redraft: false });
  });
  it("updates an upcoming job whose new date is still inside the window", () => {
    const job = { filing_type: "IRP" as const, period: "2026", due_date: "2026-12-31", asks_count: 0, status: "upcoming" as const };
    expect(reconcileJob(job, { period: "2027", dueDate: "2027-01-31" }, NOW)).toMatchObject({ action: "update", period: "2027" });
  });
  it("handles every status without throwing", () => {
    for (const status of JOB_STATUSES) {
      expect(() => reconcileJob({ ...base, status }, ucrTarget, NOW)).not.toThrow();
    }
  });
});

describe("ucrDraftFeeIsStale", () => {
  it("is true for UCR drafts priced before the fee-table fix", () => {
    expect(ucrDraftFeeIsStale({ filing_type: "UCR", draft_payload: { computed: { fee: 353 } } })).toBe(true);
  });
  it("is false for current drafts, other filing types, and empty drafts", () => {
    expect(ucrDraftFeeIsStale({ filing_type: "UCR", draft_payload: { computed: { feeSource: UCR_FEE_SOURCE } } })).toBe(false);
    expect(ucrDraftFeeIsStale({ filing_type: "IFTA", draft_payload: { kind: "ifta_return" } })).toBe(false);
    expect(ucrDraftFeeIsStale({ filing_type: "UCR", draft_payload: null })).toBe(false);
  });
});
