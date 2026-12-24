/**
 * Canonical plan data — single source of truth for marketing pages.
 *
 * Homepage, /pricing, and /new-authority all render tier names, prices,
 * taglines, and feature lists from here so the pages can't drift apart
 * (the T11 bug: homepage and pricing once listed different Full Service
 * features). Feature lists mirror the /pricing page verbatim.
 *
 * Pricing set 2026-12-01 (round three, owner-directed fair-market fix —
 * see pricing-fix-2026-12-01.md): Managed $79 / Full Service $119 per
 * truck/mo for trucks 1–5, stepping down $10/truck at 6+ trucks. Annual
 * billing = pay for 10 months (2 months free). Subscribers never pay
 * per-filing fees — every filing in tier scope is included.
 *
 * The dashboard billing page also reads the current tiers from here.
 * Stripe price IDs live in env vars (lib/stripe.ts); when a price here
 * changes, the matching Stripe price must change with it.
 */

/**
 * The free-plan offer, word for word. Every page that describes the free
 * plan renders this constant so the wording cannot drift. The free plan
 * has no clock; only paid plans have a 14-day trial (see paidTrialLine).
 */
export const freeFirstTruckLine =
  "Your first truck is free forever: full deadline tracking, no credit card, no time limit.";

/** Paid subscriptions start with a 14-day trial (checkout trial_period_days). */
export const paidTrialLine = "Paid plans start with a 14-day free trial.";

export interface Plan {
  slug: string;
  name: string;
  /** Price per truck, per month, in USD — trucks 1–5. */
  price: number;
  /** Price per truck, per month, in USD — trucks 6+. */
  price6Plus: number;
  tagline: string;
  description: string;
  features: string[];
  popular: boolean;
}

/** Annual price per truck = 10 × monthly (2 months free). */
export function annualPrice(plan: Plan, sixPlus = false): number {
  return (sixPlus ? plan.price6Plus : plan.price) * 10;
}

export const plans: Plan[] = [
  {
    name: "Starter",
    slug: "starter",
    description: "Self-service tools to manage your own compliance",
    price: 15,
    price6Plus: 15,
    tagline: "You file, we track",
    features: [
      "IFTA calculator with tax rates",
      "Deadline alerts (30/14/7/1 day)",
      "FMCSA authority lookup",
      "CSV mileage import",
      "Email & SMS reminders",
      "Mobile access",
    ],
    popular: false,
  },
  {
    name: "Managed",
    slug: "managed",
    description: "We file IFTA, IRP, UCR, and 2290 for you — no per-filing fees",
    price: 79,
    price6Plus: 69,
    tagline: "We file, you drive",
    features: [
      "Everything in Starter",
      "We file IFTA quarterly returns",
      "We file IRP renewals",
      "We file UCR & 2290",
      "No per-filing fees — filings are included",
      "Proactive deadline management",
      "Document storage (25GB)",
      "Priority support",
      "Team collaboration (10 users)",
    ],
    popular: true,
  },
  {
    name: "Full Service",
    slug: "full_service",
    description: "Your dedicated compliance department",
    price: 119,
    price6Plus: 109,
    tagline: "Replace your compliance agent",
    features: [
      "Everything in Managed",
      "Dedicated compliance manager",
      "Audit defense & prep",
      "BOC-3 filing & management",
      "Drug & alcohol program tracking & reminders",
      "Unlimited document storage",
      "Phone support & Slack channel",
    ],
    popular: false,
  },
];

export function getPlan(slug: string): Plan {
  const plan = plans.find((p) => p.slug === slug);
  if (!plan) throw new Error(`Unknown plan slug: ${slug}`);
  return plan;
}

/**
 * New Authority Package — one-time front door for newly granted carriers.
 * Setup is NOT bundled into Full Service; it is sold here, once.
 * Government fees (FMCSA $300/authority type, UCR, state fees) pass
 * through at cost, on their own line.
 */
export const newAuthorityPackage = {
  name: "New Authority Package",
  price: 449,
  tagline: "Your authority, filed right — once",
  includes: [
    "DOT/MC authority application handling",
    "BOC-3 process agent filing",
    "UCR registration",
    "IFTA & IRP account setup",
    "First-90-days deadline calendar, configured for your grant date",
    "First 90 days of Managed filings included",
  ],
};

/**
 * File-For-Me — à la carte done-for-you filings for non-subscribers.
 * One flat service fee per filing; government fees/taxes pass through
 * at cost. Some filings (MCS-150) have no government fee at all, and
 * the copy must say so (fileForMeFeeNote). Managed and Full Service subscribers pay $0 per filing —
 * filings in tier scope are included in the subscription.
 */
export const fileForMePrice = 99;

export const fileForMeMenu: { filing: string; note: string }[] = [
  { filing: "IFTA quarterly return", note: "per truck, per quarter" },
  { filing: "IRP registration / renewal", note: "per truck" },
  { filing: "Form 2290 (HVUT)", note: "per truck; IRS tax at cost" },
  { filing: "UCR registration", note: "per carrier; UCR fee at cost" },
  { filing: "BOC-3 filing", note: "one-time" },
  { filing: "MCS-150 update", note: "per update; no government fee" },
];

/**
 * Shown with the File-For-Me menu. The MCS-150 biennial update has no
 * government fee: FMCSA lets carriers file it themselves at no cost
 * (fmcsa.dot.gov/BiennialUpdate) and warns about third parties that
 * charge for it. The $99 is PermitIQ's service fee only.
 */
export const fileForMeFeeNote =
  "The $99 is our service fee for doing the filing. The MCS-150 update has no government fee: you can file it with FMCSA yourself at no cost at fmcsa.dot.gov/BiennialUpdate.";
