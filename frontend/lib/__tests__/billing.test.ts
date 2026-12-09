import { describe, expect, it } from "vitest";
import {
  selectOneTimePrice,
  selectSubscriptionPrice,
  stripeAmountCents,
  verifyOneTimePrice,
  verifySubscriptionPrice,
  type PriceLike,
} from "../billing";

const ENV = {
  STRIPE_PRICE_MANAGED_MONTHLY: "price_mm",
  STRIPE_PRICE_MANAGED_YEARLY: "price_my",
  STRIPE_PRICE_FULL_SERVICE_MONTHLY: "price_fm",
  STRIPE_PRICE_FULL_SERVICE_YEARLY: "price_fy",
  STRIPE_PRICE_FILE_FOR_ME: "price_ffm",
  STRIPE_PRICE_NEW_AUTHORITY: "price_na",
};

/** A Stripe graduated price as the founder will set it up in the dashboard. */
function graduated(baseCents: number, extraCents: number, interval: "month" | "year"): PriceLike {
  return {
    active: true,
    currency: "usd",
    type: "recurring",
    billing_scheme: "tiered",
    tiers_mode: "graduated",
    recurring: { interval, interval_count: 1, usage_type: "licensed" },
    tiers: [
      { up_to: 3, flat_amount: baseCents, unit_amount: 0 },
      { up_to: null, flat_amount: null, unit_amount: extraCents },
    ],
  };
}

describe("selectSubscriptionPrice", () => {
  it("sends quantity = truck count with the right price ID", () => {
    const s = selectSubscriptionPrice({ plan: "managed", billing: "monthly", truckCount: 9 }, ENV);
    expect(s).toEqual({
      ok: true,
      plan: "managed",
      billing: "monthly",
      priceId: "price_mm",
      quantity: 9,
      expectedAmountCents: 21900,
    });
  });

  it("picks each plan and interval's own env var", () => {
    const ids = (["managed", "full_service"] as const).flatMap((plan) =>
      (["monthly", "yearly"] as const).map((billing) => {
        const s = selectSubscriptionPrice({ plan, billing, truckCount: 1 }, ENV);
        return s.ok ? s.priceId : s.error;
      }),
    );
    expect(ids).toEqual(["price_mm", "price_my", "price_fm", "price_fy"]);
  });

  it("prices yearly Full Service at 10 months", () => {
    const s = selectSubscriptionPrice({ plan: "full_service", billing: "yearly", truckCount: 9 }, ENV);
    expect(s.ok && s.expectedAmountCents).toBe(379000);
  });

  it("uses a minimum quantity of 1 and whole trucks", () => {
    for (const truckCount of [0, -3, 0.5]) {
      const s = selectSubscriptionPrice({ plan: "managed", billing: "monthly", truckCount }, ENV);
      expect(s.ok && s.quantity).toBe(1);
    }
    const s = selectSubscriptionPrice({ plan: "managed", billing: "monthly", truckCount: "4" }, ENV);
    expect(s.ok && s.quantity).toBe(4);
  });

  it("defaults billing to monthly", () => {
    const s = selectSubscriptionPrice({ plan: "managed", truckCount: 2 }, ENV);
    expect(s.ok && s.priceId).toBe("price_mm");
  });

  it("never sends Free or the retired Starter plan to Stripe", () => {
    for (const plan of ["free", "starter"]) {
      const s = selectSubscriptionPrice({ plan, billing: "monthly", truckCount: 1 }, ENV);
      expect(s).toMatchObject({ ok: false, status: 400 });
    }
  });

  it("rejects unknown plans, bad intervals, and missing or huge truck counts", () => {
    expect(selectSubscriptionPrice({ plan: "enterprise", billing: "monthly", truckCount: 1 }, ENV).ok).toBe(false);
    expect(selectSubscriptionPrice({ plan: "managed", billing: "weekly", truckCount: 1 }, ENV).ok).toBe(false);
    expect(selectSubscriptionPrice({ plan: "managed", billing: "monthly" }, ENV).ok).toBe(false);
    expect(selectSubscriptionPrice({ plan: "managed", billing: "monthly", truckCount: "abc" }, ENV).ok).toBe(false);
    expect(selectSubscriptionPrice({ plan: "managed", billing: "monthly", truckCount: 5000 }, ENV).ok).toBe(false);
  });

  it("returns a clear error, not a fallback price, when the env var is unset", () => {
    const s = selectSubscriptionPrice(
      { plan: "full_service", billing: "yearly", truckCount: 2 },
      { ...ENV, STRIPE_PRICE_FULL_SERVICE_YEARLY: "  " },
    );
    expect(s).toMatchObject({ ok: false, status: 503 });
    expect(!s.ok && s.error).toContain("Nothing was charged");
  });
});

describe("selectOneTimePrice", () => {
  it("File-For-Me is $99, quantity 1", () => {
    expect(selectOneTimePrice("file_for_me", ENV)).toEqual({
      ok: true,
      priceId: "price_ffm",
      quantity: 1,
      expectedAmountCents: 9900,
    });
  });

  it("New Authority Package is $449", () => {
    const s = selectOneTimePrice("new_authority", ENV);
    expect(s.ok && s.expectedAmountCents).toBe(44900);
    expect(s.ok && s.priceId).toBe("price_na");
  });

  it("errors when unset", () => {
    expect(selectOneTimePrice("file_for_me", {})).toMatchObject({ ok: false, status: 503 });
    expect(selectOneTimePrice("new_authority", {})).toMatchObject({ ok: false, status: 503 });
  });
});

describe("stripeAmountCents", () => {
  it("adds up a graduated price the way Stripe does", () => {
    const p = graduated(9900, 2000, "month");
    expect(stripeAmountCents(p, 1)).toBe(9900);
    expect(stripeAmountCents(p, 3)).toBe(9900);
    expect(stripeAmountCents(p, 4)).toBe(11900);
    expect(stripeAmountCents(p, 9)).toBe(21900);
  });

  it("handles per-unit and volume prices", () => {
    expect(stripeAmountCents({ billing_scheme: "per_unit", unit_amount: 7900 }, 3)).toBe(23700);
    expect(
      stripeAmountCents(
        { billing_scheme: "tiered", tiers_mode: "volume", tiers: [{ up_to: 3, flat_amount: 100, unit_amount: 10 }, { up_to: null, flat_amount: 0, unit_amount: 5 }] },
        4,
      ),
    ).toBe(20);
  });
});

describe("verifySubscriptionPrice", () => {
  it("accepts correctly built graduated prices for all four plan/interval pairs", () => {
    expect(verifySubscriptionPrice(graduated(9900, 2000, "month"), "managed", "monthly")).toBeNull();
    expect(verifySubscriptionPrice(graduated(99000, 20000, "year"), "managed", "yearly")).toBeNull();
    expect(verifySubscriptionPrice(graduated(19900, 3000, "month"), "full_service", "monthly")).toBeNull();
    expect(verifySubscriptionPrice(graduated(199000, 30000, "year"), "full_service", "yearly")).toBeNull();
  });

  it("accepts tier 1 built as a unit price of 0 plus flat fee in any order of nulls", () => {
    const p = graduated(9900, 2000, "month");
    p.tiers![0] = { up_to: 3, flat_amount: 9900, unit_amount: null };
    p.tiers![1] = { up_to: null, flat_amount: 0, unit_amount: 2000 };
    expect(verifySubscriptionPrice(p, "managed", "monthly")).toBeNull();
  });

  it("rejects an old per-truck price left in the env var", () => {
    const old: PriceLike = {
      active: true,
      currency: "usd",
      type: "recurring",
      billing_scheme: "per_unit",
      unit_amount: 7900,
      recurring: { interval: "month", interval_count: 1, usage_type: "licensed" },
    };
    expect(verifySubscriptionPrice(old, "managed", "monthly")).toMatch(/expected 9900 cents/);
  });

  it("rejects the wrong interval, plan, tier break, or currency", () => {
    expect(verifySubscriptionPrice(graduated(9900, 2000, "month"), "managed", "yearly")).toMatch(/expected 1 year/);
    expect(verifySubscriptionPrice(graduated(9900, 2000, "month"), "full_service", "monthly")).not.toBeNull();
    const wrongBreak = graduated(9900, 2000, "month");
    wrongBreak.tiers![0].up_to = 5;
    expect(verifySubscriptionPrice(wrongBreak, "managed", "monthly")).toMatch(/4 truck/);
    expect(verifySubscriptionPrice({ ...graduated(9900, 2000, "month"), currency: "cad" }, "managed", "monthly")).toMatch(/usd/);
    expect(verifySubscriptionPrice({ ...graduated(9900, 2000, "month"), active: false }, "managed", "monthly")).toMatch(/archived/);
  });
});

describe("verifyOneTimePrice", () => {
  const oneTime = (cents: number): PriceLike => ({
    active: true,
    currency: "usd",
    type: "one_time",
    billing_scheme: "per_unit",
    unit_amount: cents,
  });

  it("accepts $99 and rejects the old $150 File-For-Me price", () => {
    expect(verifyOneTimePrice(oneTime(9900), 9900)).toBeNull();
    expect(verifyOneTimePrice(oneTime(15000), 9900)).toMatch(/15000 cents, expected 9900/);
  });

  it("rejects a recurring price", () => {
    expect(verifyOneTimePrice({ ...oneTime(9900), type: "recurring" }, 9900)).toMatch(/one-time/);
  });
});
