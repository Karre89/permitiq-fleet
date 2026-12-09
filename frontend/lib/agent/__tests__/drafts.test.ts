import { describe, expect, it } from "vitest";
import { buildDraft, type JobData, type TruckSnapshot } from "../drafts";
import { UCR_FEE_SOURCE } from "../rules";

const NOW = new Date("2026-12-09T12:00:00Z");

function data(truckCount: number): JobData {
  const trucks: TruckSnapshot[] = Array.from({ length: truckCount }, (_, i) => ({
    id: `t${i}`, vin: `VIN${i}`, license_plate: `P${i}`, state: "WA", year: 2020, make: "Make", model: "Model", status: "active",
  }));
  return {
    company: { id: "c1", name: "Test Carrier", usdot_number: "1234567" },
    trucks, documentTypes: [], iftaRows: [], priorIftaRows: [], distanceRows: [],
  };
}

describe("buildDraft UCR", () => {
  it("prices the job's registration year from the published table", () => {
    const { payload } = buildDraft("UCR", "2027", null, data(4), NOW);
    expect(payload.computed).toMatchObject({
      feeSource: UCR_FEE_SOURCE, registrationYear: 2027, feeScheduleYear: 2027, fee: 167, bracket: "3-5 vehicles",
    });
  });
  it("uses the 2026 amounts for a 2026 registration", () => {
    const { payload } = buildDraft("UCR", "2026", null, data(1), NOW);
    expect(payload.computed).toMatchObject({ registrationYear: 2026, fee: 46 });
  });
});
