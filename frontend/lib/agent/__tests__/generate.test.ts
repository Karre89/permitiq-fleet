import { describe, expect, it } from "vitest";
import type { ComplianceDeadline } from "@/lib/supabase";
import { candidateFromDeadline, iftaPeriodForDueDate, periodForDeadline } from "../generate";

const NOW = new Date("2026-12-09T12:00:00Z");

function deadline(type: string, due: string): ComplianceDeadline {
  return { id: "d1", company_id: "c1", deadline_type: type, due_date: due, status: "upcoming" } as unknown as ComplianceDeadline;
}

describe("periodForDeadline", () => {
  it("labels UCR by registration year, not due year", () => {
    expect(periodForDeadline("UCR", "2026-12-31")).toBe("2027");
  });
  it("keeps due-year labels for the other annual and biennial filings", () => {
    expect(periodForDeadline("FORM_2290", "2027-08-31")).toBe("2027");
    expect(periodForDeadline("MCS_150", "2028-07-31")).toBe("2028");
    expect(periodForDeadline("IRP", "2027-02-28")).toBe("2027");
  });
  it("keeps IFTA quarters and the BOC-3 one-time label", () => {
    expect(periodForDeadline("IFTA", "2027-01-31")).toBe("2026-Q4");
    expect(iftaPeriodForDueDate("2026-04-30").period).toBe("2026-Q1");
    expect(periodForDeadline("BOC_3", "9999-12-31")).toBe("initial");
  });
});

describe("candidateFromDeadline", () => {
  it("opens the UCR job for the 2027 registration year", () => {
    expect(candidateFromDeadline(deadline("ucr", "2026-12-31"), NOW)).toMatchObject({
      filingType: "UCR",
      period: "2027",
      dueDate: "2026-12-31",
    });
  });
  it("does not open a job outside the window", () => {
    expect(candidateFromDeadline(deadline("mcs150", "2028-07-31"), NOW)).toBeNull();
  });
  it("ignores types the agent does not manage", () => {
    expect(candidateFromDeadline(deadline("drug_test", "2026-12-31"), NOW)).toBeNull();
  });
});
