import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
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
// Per-truck pricing: owner_operator is flat rate, others are per-unit (quantity = truck count)
export const PRICE_IDS = {
  owner_operator_monthly: process.env.STRIPE_PRICE_OWNER_OPERATOR_MONTHLY || "",
  owner_operator_yearly: process.env.STRIPE_PRICE_OWNER_OPERATOR_YEARLY || "",
  small_fleet_monthly: process.env.STRIPE_PRICE_SMALL_FLEET_MONTHLY || "",
  small_fleet_yearly: process.env.STRIPE_PRICE_SMALL_FLEET_YEARLY || "",
  mid_fleet_monthly: process.env.STRIPE_PRICE_MID_FLEET_MONTHLY || "",
  mid_fleet_yearly: process.env.STRIPE_PRICE_MID_FLEET_YEARLY || "",
  enterprise_monthly: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY || "",
  enterprise_yearly: process.env.STRIPE_PRICE_ENTERPRISE_YEARLY || "",
};

// Flat-rate tiers (quantity always 1)
const FLAT_RATE_TIERS = ["owner_operator"];
export { FLAT_RATE_TIERS };

// File-for-Me one-time payment ($150)
export const FILE_FOR_ME_PRICE_ID = process.env.STRIPE_PRICE_FILE_FOR_ME || "";

export const PLAN_TIER_MAP: Record<string, string> = {
  [PRICE_IDS.owner_operator_monthly]: "owner_operator",
  [PRICE_IDS.owner_operator_yearly]: "owner_operator",
  [PRICE_IDS.small_fleet_monthly]: "small_fleet",
  [PRICE_IDS.small_fleet_yearly]: "small_fleet",
  [PRICE_IDS.mid_fleet_monthly]: "mid_fleet",
  [PRICE_IDS.mid_fleet_yearly]: "mid_fleet",
  [PRICE_IDS.enterprise_monthly]: "enterprise",
  [PRICE_IDS.enterprise_yearly]: "enterprise",
};
