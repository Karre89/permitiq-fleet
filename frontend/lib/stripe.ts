import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY.trim(), {
      apiVersion: "2026-01-28.clover",
      typescript: true,
    });
  }
  return _stripe;
}

// Kept for backward compat — lazily initialized
export const stripe = new Proxy({} as Stripe, {
  get(_, prop) {
    return (getStripe() as any)[prop];
  },
});

// Price IDs come from env vars. Names and the checks that guard them live
// in lib/billing.ts. Managed and Full Service prices are GRADUATED tiered
// prices with quantity = truck count; checkout verifies each price against
// lib/plans.ts before creating a session.
export const PRICE_IDS: Record<string, string> = {
  managed_monthly: process.env.STRIPE_PRICE_MANAGED_MONTHLY || "",
  managed_yearly: process.env.STRIPE_PRICE_MANAGED_YEARLY || "",
  full_service_monthly: process.env.STRIPE_PRICE_FULL_SERVICE_MONTHLY || "",
  full_service_yearly: process.env.STRIPE_PRICE_FULL_SERVICE_YEARLY || "",
};

// One-time prices: File-For-Me ($99 per filing) and the New Authority
// Package ($449). Amounts are checked against lib/plans.ts at checkout.
export const FILE_FOR_ME_PRICE_ID = process.env.STRIPE_PRICE_FILE_FOR_ME || "";
export const NEW_AUTHORITY_PRICE_ID = process.env.STRIPE_PRICE_NEW_AUTHORITY || "";

// Stripe price ID -> companies.subscription_tier. Prices not listed here
// (including old Starter prices) resolve to "free" in the webhook, and
// lib/plans.ts resolveTier treats "free", "starter", and legacy values the
// same way, so nobody loses deadline tracking.
export const PLAN_TIER_MAP: Record<string, string> = Object.fromEntries(
  [
    [PRICE_IDS.managed_monthly, "managed"],
    [PRICE_IDS.managed_yearly, "managed"],
    [PRICE_IDS.full_service_monthly, "full_service"],
    [PRICE_IDS.full_service_yearly, "full_service"],
  ].filter(([key]) => key !== ""),
);

/** Fetch a price with its tiers so lib/billing.ts can check the amounts. */
export async function retrievePriceWithTiers(priceId: string): Promise<Stripe.Price> {
  return getStripe().prices.retrieve(priceId, { expand: ["tiers"] });
}
