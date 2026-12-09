/**
 * Canonical plan and price data. Single source of truth for every page,
 * email, and checkout check that shows or charges a PermitIQ price.
 *
 * Homepage, /pricing, /new-authority, /integrations, the dashboard billing
 * page, the File-For-Me buttons, the lead emails, and the Stripe checkout
 * price check all read from here, so they cannot drift apart.
 *
 * Pricing v2 (founder decision 2026-12-09, provisional, revisit after the
 * first 5 paying customers):
 *   Free          $0, deadline tracking for the whole fleet, no card.
 *   Managed       $99/mo including up to 3 trucks, +$20/mo per truck from
 *                 the 4th. We file IFTA, IRP, UCR, Form 2290, MCS-150.
 *   Full Service  $199/mo including up to 3 trucks, +$30/mo per truck from
 *                 the 4th. Managed plus BOC-3, driver qualification file
 *                 and drug & alcohol program tracking, audit prep.
 *   Annual        pay 10 months, get 12 (base and per-truck price x 10).
 * Subscribers pay no per-filing fees for filings in their tier.
 *
 * The Stripe prices behind checkout are GRADUATED tiered prices with
 * quantity = truck count: tier 1 (1 to 3 units) flat = base price, unit 0;
 * tier 2 (4+ units) unit = per-extra-truck price. lib/billing.ts checks the
 * Stripe price against these numbers before any checkout.
 */

export type PlanSlug = "free" | "managed" | "full_service";
export type BillingInterval = "monthly" | "yearly";

export interface Plan {
  slug: PlanSlug;
  name: string;
  /** Monthly price in USD covering up to `includedTrucks` trucks. */
  basePrice: number;
  /** Trucks covered by the base price. */
  includedTrucks: number;
  /** Monthly USD per truck beyond `includedTrucks`. */
  extraTruckPrice: number;
  tagline: string;
  description: string;
  features: string[];
  popular: boolean;
}

/** Annual billing: pay for 10 months, get 12. */
export const ANNUAL_MONTHS_BILLED = 10;

/** Largest fleet the calculators and checkout accept. */
export const MAX_TRUCKS = 1000;

export const plans: Plan[] = [
  {
    name: "Free",
    slug: "free",
    description: "Deadline tracking for your whole fleet. You file, we remind you.",
    basePrice: 0,
    includedTrucks: 0,
    extraTruckPrice: 0,
    tagline: "You file, we track",
    features: [
      "Deadline tracking for every truck",
      "Deadline alerts (30/14/7/1 day)",
      "IFTA calculator with tax rates",
      "Samsara ELD auto-sync",
      "CSV mileage import",
      "FMCSA authority lookup",
      "Document storage",
      "No credit card",
    ],
    popular: false,
  },
  {
    name: "Managed",
    slug: "managed",
    description: "We file IFTA, IRP, UCR, Form 2290, and MCS-150 for you. No per-filing fees.",
    basePrice: 99,
    includedTrucks: 3,
    extraTruckPrice: 20,
    tagline: "We file, you drive",
    features: [
      "Everything in Free",
      "We file IFTA quarterly returns",
      "We file IRP renewals",
      "We file UCR and Form 2290",
      "We file MCS-150 updates",
      "No per-filing fees for these filings",
    ],
    popular: true,
  },
  {
    name: "Full Service",
    slug: "full_service",
    description: "Everything in Managed, plus BOC-3, driver files, drug and alcohol tracking, and audit prep.",
    basePrice: 199,
    includedTrucks: 3,
    extraTruckPrice: 30,
    tagline: "We file and keep your records ready for an audit",
    features: [
      "Everything in Managed",
      "BOC-3 filing",
      "Driver qualification file tracking and reminders",
      "Drug and alcohol program tracking and reminders",
      "Audit prep",
    ],
    popular: false,
  },
];

/** Paid plans, in upgrade order. */
export const paidPlans: Plan[] = plans.filter((p) => p.basePrice > 0);

/**
 * Clamp a truck count to a whole number from 1 to MAX_TRUCKS.
 * Non-numbers and values below 1 become 1.
 */
export function normalizeTruckCount(trucks: unknown): number {
  const n = typeof trucks === "string" && trucks.trim() !== "" ? Number(trucks) : trucks;
  if (typeof n !== "number" || !Number.isFinite(n)) return 1;
  return Math.min(MAX_TRUCKS, Math.max(1, Math.floor(n)));
}

function resolvePlan(plan: Plan | PlanSlug): Plan {
  return typeof plan === "string" ? getPlan(plan) : plan;
}

/** Trucks billed at the per-extra-truck price. */
export function extraTrucks(plan: Plan | PlanSlug, trucks: number): number {
  const p = resolvePlan(plan);
  return Math.max(0, normalizeTruckCount(trucks) - p.includedTrucks);
}

/** Monthly price in USD for a fleet of `trucks` on `plan`. */
export function monthlyPrice(plan: Plan | PlanSlug, trucks: number): number {
  const p = resolvePlan(plan);
  return p.basePrice + extraTrucks(p, trucks) * p.extraTruckPrice;
}

/** Yearly price in USD (pay 10 months, get 12). */
export function annualPrice(plan: Plan | PlanSlug, trucks: number): number {
  return monthlyPrice(plan, trucks) * ANNUAL_MONTHS_BILLED;
}

/** Price for one billing period in USD. */
export function periodPrice(plan: Plan | PlanSlug, trucks: number, interval: BillingInterval): number {
  return interval === "yearly" ? annualPrice(plan, trucks) : monthlyPrice(plan, trucks);
}

/** "$1,234" style formatting, whole dollars. */
export function usd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

/**
 * One-line price summary, e.g.
 * "$99/mo for up to 3 trucks, then $20/mo per truck" or "$0".
 */
export function priceSummary(plan: Plan | PlanSlug, interval: BillingInterval = "monthly"): string {
  const p = resolvePlan(plan);
  if (p.basePrice === 0) return "$0";
  const m = interval === "yearly" ? ANNUAL_MONTHS_BILLED : 1;
  const per = interval === "yearly" ? "yr" : "mo";
  return `${usd(p.basePrice * m)}/${per} for up to ${p.includedTrucks} trucks, then ${usd(p.extraTruckPrice * m)}/${per} per truck`;
}

/**
 * Tier values stored in companies.subscription_tier.
 *
 * The column is free text (default 'starter', no check constraint).
 * Current values: 'free', 'managed', 'full_service'. Older values are
 * still accepted:
 *   'starter' (the retired $15 plan) is Free tracking now.
 *   'owner_operator', 'small_fleet', 'mid_fleet', 'enterprise',
 *   'professional' are pre-2026 plans, shown as legacy.
 * Unknown, empty, or null values resolve to Free so nothing crashes and
 * no one loses deadline tracking. No data migration is needed.
 */
export const LEGACY_TIER_NAMES: Record<string, string> = {
  owner_operator: "Owner-Operator",
  small_fleet: "Small Fleet",
  mid_fleet: "Mid Fleet",
  enterprise: "Enterprise",
  professional: "Professional",
};

export interface ResolvedTier {
  /** The current plan whose access this tier gets. */
  plan: Plan;
  /** Set when the stored value is a pre-2026 legacy plan. */
  legacyName: string | null;
}

export function resolveTier(raw: string | null | undefined): ResolvedTier {
  const value = (raw ?? "").trim().toLowerCase();
  if (value === "managed") return { plan: getPlan("managed"), legacyName: null };
  if (value === "full_service") return { plan: getPlan("full_service"), legacyName: null };
  return { plan: getPlan("free"), legacyName: LEGACY_TIER_NAMES[value] ?? null };
}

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
