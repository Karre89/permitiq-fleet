import { describe, expect, it } from "vitest";
import {
  annualPrice,
  fileForMeFeeNote,
  fileForMePrice,
  getPlan,
  monthlyPrice,
  newAuthorityPackage,
  normalizeTruckCount,
  paidPlans,
  plans,
  priceSummary,
  resolveTier,
} from "../plans";

describe("pricing v2 plan data", () => {
  it("has Free, Managed, Full Service in that order", () => {
    expect(plans.map((p) => p.slug)).toEqual(["free", "managed", "full_service"]);
    expect(paidPlans.map((p) => p.slug)).toEqual(["managed", "full_service"]);
  });

  it("sets the founder's numbers", () => {
    expect(getPlan("managed")).toMatchObject({ basePrice: 99, includedTrucks: 3, extraTruckPrice: 20 });
    expect(getPlan("full_service")).toMatchObject({ basePrice: 199, includedTrucks: 3, extraTruckPrice: 30 });
    expect(getPlan("free").basePrice).toBe(0);
    expect(fileForMePrice).toBe(99);
    expect(newAuthorityPackage.price).toBe(449);
  });

  it("makes no claims we cannot back", () => {
    const text = JSON.stringify(plans).toLowerCase();
    expect(text).not.toContain("dedicated compliance manager");
    expect(text).not.toContain("slack");
    expect(text).not.toContain("audit defense");
    expect(text).not.toContain("—");
  });

  it("keeps the File-For-Me fee note in step with the price", () => {
    expect(fileForMeFeeNote).toContain(`$${fileForMePrice}`);
  });
});

describe("monthlyPrice", () => {
  it.each([
    ["managed", 1, 99],
    ["managed", 3, 99],
    ["managed", 4, 119],
    ["managed", 9, 219],
    ["full_service", 1, 199],
    ["full_service", 3, 199],
    ["full_service", 4, 229],
    ["full_service", 9, 379],
    ["free", 1, 0],
    ["free", 250, 0],
  ] as const)("%s with %i trucks = $%i/mo", (slug, trucks, want) => {
    expect(monthlyPrice(slug, trucks)).toBe(want);
  });

  it("treats 0, negative, fractional, and junk truck counts safely", () => {
    expect(monthlyPrice("managed", 0)).toBe(99);
    expect(monthlyPrice("managed", -4)).toBe(99);
    expect(monthlyPrice("managed", 4.9)).toBe(119);
    expect(monthlyPrice("managed", Number.NaN)).toBe(99);
  });
});

describe("annualPrice (pay 10 months, get 12)", () => {
  it("base is $990 / $1,990 per year", () => {
    expect(annualPrice("managed", 3)).toBe(990);
    expect(annualPrice("full_service", 3)).toBe(1990);
  });

  it("each extra truck is $200 / $300 per year", () => {
    expect(annualPrice("managed", 4) - annualPrice("managed", 3)).toBe(200);
    expect(annualPrice("full_service", 4) - annualPrice("full_service", 3)).toBe(300);
    expect(annualPrice("managed", 9)).toBe(2190);
    expect(annualPrice("full_service", 9)).toBe(3790);
  });
});

describe("priceSummary", () => {
  it("reads the plan numbers", () => {
    expect(priceSummary("managed")).toBe("$99/mo for up to 3 trucks, then $20/mo per truck");
    expect(priceSummary("full_service", "yearly")).toBe("$1,990/yr for up to 3 trucks, then $300/yr per truck");
    expect(priceSummary("free")).toBe("$0");
  });
});

describe("normalizeTruckCount", () => {
  it("clamps to a whole number of at least 1", () => {
    expect(normalizeTruckCount(7)).toBe(7);
    expect(normalizeTruckCount("12")).toBe(12);
    expect(normalizeTruckCount("")).toBe(1);
    expect(normalizeTruckCount(undefined)).toBe(1);
    expect(normalizeTruckCount(0)).toBe(1);
    expect(normalizeTruckCount(1e9)).toBe(1000);
  });
});

describe("resolveTier (companies.subscription_tier)", () => {
  it("keeps current paid tiers", () => {
    expect(resolveTier("managed")).toEqual({ plan: getPlan("managed"), legacyName: null });
    expect(resolveTier("full_service").plan.slug).toBe("full_service");
  });

  it("maps the retired starter plan and empty values to Free, not legacy", () => {
    for (const raw of ["starter", "free", "", null, undefined, "STARTER "]) {
      expect(resolveTier(raw)).toEqual({ plan: getPlan("free"), legacyName: null });
    }
  });

  it("maps pre-2026 tiers to Free access with a legacy label", () => {
    expect(resolveTier("small_fleet")).toEqual({ plan: getPlan("free"), legacyName: "Small Fleet" });
    expect(resolveTier("enterprise").legacyName).toBe("Enterprise");
  });

  it("never throws on an unknown value", () => {
    expect(resolveTier("something_new").plan.slug).toBe("free");
  });
});
