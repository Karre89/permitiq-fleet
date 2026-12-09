import { describe, expect, it } from "vitest";
import {
  calculateUcr,
  currentUcrRegistrationYear,
  getUcrBrackets,
  ucrDueDateForRegistrationYear,
  UCR_FEES_BY_YEAR,
} from "../ucr-calculator";

// Expected amounts: UCR Plan fee brackets, https://plan.ucr.gov/fee-brackets/ (checked 2026-12-09).
describe("UCR fee table", () => {
  it("matches the published 2026 and 2027 motor carrier fees", () => {
    expect(UCR_FEES_BY_YEAR[2026]).toEqual([46, 138, 276, 963, 4592, 44836]);
    expect(UCR_FEES_BY_YEAR[2027]).toEqual([55, 167, 333, 1163, 5548, 54165]);
  });
  it("prices each bracket boundary", () => {
    const fee = (n: number) => calculateUcr({ fleetSize: n, carrierType: "motor_carrier", registrationYear: 2027 }).fee;
    expect([0, 2, 3, 5, 6, 20, 21, 100, 101, 1000, 1001].map(fee)).toEqual([
      55, 55, 167, 167, 333, 333, 1163, 1163, 5548, 5548, 54165,
    ]);
  });
  it("charges brokers and leasing companies the B1 fee", () => {
    expect(calculateUcr({ fleetSize: 40, carrierType: "broker", registrationYear: 2026 }).fee).toBe(46);
  });
  it("warns instead of inventing a fee for an unpublished year", () => {
    const r = calculateUcr({ fleetSize: 1, carrierType: "motor_carrier", registrationYear: 2028 });
    expect(r.feeScheduleYear).toBe(2027);
    expect(r.fee).toBe(55);
    expect(r.warnings.join(" ")).toContain("not published");
  });
});

describe("UCR registration year and due date", () => {
  it("switches to next year's registration on October 1", () => {
    expect(currentUcrRegistrationYear(new Date(2026, 8, 30))).toBe(2026);
    expect(currentUcrRegistrationYear(new Date(2026, 9, 1))).toBe(2027);
  });
  it("is due Dec 31 of the prior year", () => {
    expect(ucrDueDateForRegistrationYear(2027)).toBe("December 31, 2026");
    expect(calculateUcr({ fleetSize: 1, carrierType: "motor_carrier", now: new Date(2026, 10, 15) }).dueDate).toBe(
      "December 31, 2026",
    );
  });
  it("lists brackets for the requested year", () => {
    expect(getUcrBrackets(2026)[0].fee).toBe(46);
    expect(getUcrBrackets(2027)[5].maxDisplay).toBe("1,001+");
  });
});
