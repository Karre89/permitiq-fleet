/**
 * Pure checkout logic: which Stripe price, what quantity, and whether the
 * Stripe price object really charges what lib/plans.ts says. No network
 * and no Stripe SDK import, so it is unit tested without either.
 *
 * Env vars (Stripe price IDs, read at call time):
 *   STRIPE_PRICE_MANAGED_MONTHLY       graduated, monthly
 *   STRIPE_PRICE_MANAGED_YEARLY        graduated, yearly
 *   STRIPE_PRICE_FULL_SERVICE_MONTHLY  graduated, monthly
 *   STRIPE_PRICE_FULL_SERVICE_YEARLY   graduated, yearly
 *   STRIPE_PRICE_FILE_FOR_ME           one-time, per filing
 *   STRIPE_PRICE_NEW_AUTHORITY         one-time, New Authority Package
 *
 * The four subscription names are the same names the old per-truck prices
 * used. If one still points at an old price, verifySubscriptionPrice fails
 * and checkout returns an error instead of charging the old amount.
 */

import {
  fileForMePrice,
  getPlan,
  MAX_TRUCKS,
  newAuthorityPackage,
  periodPrice,
  type BillingInterval,
  type PlanSlug,
} from "./plans";

type Env = Record<string, string | undefined>;

export const SUBSCRIPTION_PRICE_ENV: Record<"managed" | "full_service", Record<BillingInterval, string>> = {
  managed: {
    monthly: "STRIPE_PRICE_MANAGED_MONTHLY",
    yearly: "STRIPE_PRICE_MANAGED_YEARLY",
  },
  full_service: {
    monthly: "STRIPE_PRICE_FULL_SERVICE_MONTHLY",
    yearly: "STRIPE_PRICE_FULL_SERVICE_YEARLY",
  },
};

export const FILE_FOR_ME_PRICE_ENV = "STRIPE_PRICE_FILE_FOR_ME";
export const NEW_AUTHORITY_PRICE_ENV = "STRIPE_PRICE_NEW_AUTHORITY";

export type Selection<T> =
  | ({ ok: true } & T)
  | { ok: false; status: number; error: string };

export interface SubscriptionSelection {
  plan: "managed" | "full_service";
  billing: BillingInterval;
  priceId: string;
  quantity: number;
  /** What this quantity costs per period, in cents, per lib/plans.ts. */
  expectedAmountCents: number;
}

/**
 * Pick the Stripe price and quantity for a subscription checkout.
 * quantity = truck count (whole number, at least 1). Free never goes to
 * Stripe. A missing price env var is an error, never a fallback.
 */
export function selectSubscriptionPrice(
  input: { plan?: unknown; billing?: unknown; truckCount?: unknown },
  env: Env = process.env,
): Selection<SubscriptionSelection> {
  const plan = input.plan;
  if (plan === "free" || plan === "starter") {
    return { ok: false, status: 400, error: "The Free plan has no checkout. Deadline tracking is already on." };
  }
  if (plan !== "managed" && plan !== "full_service") {
    return { ok: false, status: 400, error: "Unknown plan." };
  }

  const billing = input.billing ?? "monthly";
  if (billing !== "monthly" && billing !== "yearly") {
    return { ok: false, status: 400, error: "Billing must be monthly or yearly." };
  }

  const raw = typeof input.truckCount === "string" && input.truckCount.trim() !== ""
    ? Number(input.truckCount)
    : input.truckCount;
  if (typeof raw !== "number" || !Number.isFinite(raw)) {
    return { ok: false, status: 400, error: "Truck count is required." };
  }
  if (raw > MAX_TRUCKS) {
    return { ok: false, status: 400, error: `For more than ${MAX_TRUCKS} trucks, contact support.` };
  }
  const quantity = Math.max(1, Math.floor(raw));

  const envName = SUBSCRIPTION_PRICE_ENV[plan][billing];
  const priceId = (env[envName] ?? "").trim();
  if (!priceId) {
    return {
      ok: false,
      status: 503,
      error: `${getPlan(plan).name} (${billing}) checkout is not set up yet. Nothing was charged. Contact support.`,
    };
  }

  return {
    ok: true,
    plan,
    billing,
    priceId,
    quantity,
    expectedAmountCents: periodPrice(plan, quantity, billing) * 100,
  };
}

export type OneTimeProduct = "file_for_me" | "new_authority";

export function selectOneTimePrice(
  product: OneTimeProduct,
  env: Env = process.env,
): Selection<{ priceId: string; quantity: 1; expectedAmountCents: number }> {
  const envName = product === "file_for_me" ? FILE_FOR_ME_PRICE_ENV : NEW_AUTHORITY_PRICE_ENV;
  const label = product === "file_for_me" ? "File-For-Me" : newAuthorityPackage.name;
  const dollars = product === "file_for_me" ? fileForMePrice : newAuthorityPackage.price;
  const priceId = (env[envName] ?? "").trim();
  if (!priceId) {
    return { ok: false, status: 503, error: `${label} checkout is not set up yet. Nothing was charged. Contact support.` };
  }
  return { ok: true, priceId, quantity: 1, expectedAmountCents: dollars * 100 };
}

/** The subset of a Stripe Price object these checks read. */
export interface PriceLike {
  id?: string;
  active?: boolean;
  currency?: string;
  type?: string;
  billing_scheme?: string | null;
  tiers_mode?: string | null;
  unit_amount?: number | null;
  recurring?: { interval?: string; interval_count?: number; usage_type?: string } | null;
  tiers?: { up_to: number | null; flat_amount: number | null; unit_amount: number | null }[] | null;
}

/** Cents Stripe charges for `quantity` units of a price, or null if unknown. */
export function stripeAmountCents(price: PriceLike, quantity: number): number | null {
  if (price.billing_scheme === "tiered") {
    if (!price.tiers || price.tiers.length === 0) return null;
    if (price.tiers_mode === "graduated") {
      let total = 0;
      let lower = 0;
      for (const tier of price.tiers) {
        if (quantity <= lower) break;
        const upper = tier.up_to ?? Infinity;
        const units = Math.min(quantity, upper) - lower;
        total += (tier.flat_amount ?? 0) + units * (tier.unit_amount ?? 0);
        lower = upper;
      }
      return total;
    }
    if (price.tiers_mode === "volume") {
      const tier = price.tiers.find((t) => t.up_to === null || quantity <= t.up_to);
      if (!tier) return null;
      return (tier.flat_amount ?? 0) + quantity * (tier.unit_amount ?? 0);
    }
    return null;
  }
  if (typeof price.unit_amount !== "number") return null;
  return price.unit_amount * quantity;
}

/** Fleet sizes the price shape is checked at (covers both tiers). */
const CHECK_QUANTITIES = [1, 2, 3, 4, 5, 9, 25, 100];

/**
 * Confirm a Stripe price charges exactly what lib/plans.ts says for this
 * plan and interval at every checked fleet size. Returns an error string,
 * or null when the price matches.
 */
export function verifySubscriptionPrice(
  price: PriceLike,
  plan: PlanSlug,
  billing: BillingInterval,
): string | null {
  if (price.active === false) return "price is archived";
  if (price.currency !== "usd") return `currency is ${price.currency}, expected usd`;
  if (price.type !== "recurring" || !price.recurring) return "price is not recurring";
  const wantInterval = billing === "yearly" ? "year" : "month";
  if (price.recurring.interval !== wantInterval || (price.recurring.interval_count ?? 1) !== 1) {
    return `price bills every ${price.recurring.interval_count ?? 1} ${price.recurring.interval}, expected 1 ${wantInterval}`;
  }
  if (price.recurring.usage_type && price.recurring.usage_type !== "licensed") {
    return "price is metered, expected licensed (quantity = trucks)";
  }
  for (const q of CHECK_QUANTITIES) {
    const got = stripeAmountCents(price, q);
    const want = periodPrice(plan, q, billing) * 100;
    if (got !== want) {
      return `for ${q} truck(s) Stripe would charge ${got === null ? "an unknown amount" : got + " cents"}, expected ${want} cents`;
    }
  }
  return null;
}

/** Confirm a one-time Stripe price charges `expectedAmountCents` for quantity 1. */
export function verifyOneTimePrice(price: PriceLike, expectedAmountCents: number): string | null {
  if (price.active === false) return "price is archived";
  if (price.currency !== "usd") return `currency is ${price.currency}, expected usd`;
  if (price.type !== "one_time") return "price is not one-time";
  const got = stripeAmountCents(price, 1);
  if (got !== expectedAmountCents) {
    return `Stripe would charge ${got === null ? "an unknown amount" : got + " cents"}, expected ${expectedAmountCents} cents`;
  }
  return null;
}
