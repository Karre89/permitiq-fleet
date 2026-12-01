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

// Price IDs — set these in environment variables after creating products in Stripe Dashboard
// All tiers are per-truck pricing (quantity = truck count)
export const PRICE_IDS: Record<string, string> = {
  starter_monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || "",
  starter_yearly: process.env.STRIPE_PRICE_STARTER_YEARLY || "",
  managed_monthly: process.env.STRIPE_PRICE_MANAGED_MONTHLY || "",
  managed_yearly: process.env.STRIPE_PRICE_MANAGED_YEARLY || "",
  full_service_monthly: process.env.STRIPE_PRICE_FULL_SERVICE_MONTHLY || "",
  full_service_yearly: process.env.STRIPE_PRICE_FULL_SERVICE_YEARLY || "",
};

// No flat-rate tiers — all are per-truck
export const FLAT_RATE_TIERS: string[] = [];

// File-for-Me one-time payment — $99 per filing as of the 2026-12-01
// pricing fix. The charged amount lives in the Stripe price object
// behind this env var: create the $99 price in Stripe and update
// STRIPE_PRICE_FILE_FOR_ME before deploying the new marketing prices
// (exact steps in ROUND-ONE-NOTES.md).
export const FILE_FOR_ME_PRICE_ID = process.env.STRIPE_PRICE_FILE_FOR_ME || "";

// Build tier map, filtering out empty keys to avoid collisions
export const PLAN_TIER_MAP: Record<string, string> = Object.fromEntries(
  [
    [PRICE_IDS.starter_monthly, "starter"],
    [PRICE_IDS.starter_yearly, "starter"],
    [PRICE_IDS.managed_monthly, "managed"],
    [PRICE_IDS.managed_yearly, "managed"],
    [PRICE_IDS.full_service_monthly, "full_service"],
    [PRICE_IDS.full_service_yearly, "full_service"],
  ].filter(([key]) => key !== ""),
);
