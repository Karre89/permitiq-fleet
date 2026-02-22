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
export const PRICE_IDS = {
  starter_monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || "",
  starter_yearly: process.env.STRIPE_PRICE_STARTER_YEARLY || "",
  professional_monthly: process.env.STRIPE_PRICE_PROFESSIONAL_MONTHLY || "",
  professional_yearly: process.env.STRIPE_PRICE_PROFESSIONAL_YEARLY || "",
  enterprise_monthly: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY || "",
  enterprise_yearly: process.env.STRIPE_PRICE_ENTERPRISE_YEARLY || "",
};

export const PLAN_TIER_MAP: Record<string, string> = {
  [PRICE_IDS.starter_monthly]: "starter",
  [PRICE_IDS.starter_yearly]: "starter",
  [PRICE_IDS.professional_monthly]: "professional",
  [PRICE_IDS.professional_yearly]: "professional",
  [PRICE_IDS.enterprise_monthly]: "enterprise",
  [PRICE_IDS.enterprise_yearly]: "enterprise",
};
