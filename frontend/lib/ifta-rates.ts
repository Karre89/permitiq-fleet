/**
 * IFTA Tax Rates and Jurisdiction Data
 *
 * Rates are in USD per gallon for diesel fuel.
 * Updated quarterly from the IFTA Tax Rate Matrix (iftach.org/taxmatrix4/).
 * Oregon (OR) uses weight-mile tax instead of fuel tax — rate is 0.0000 for IFTA.
 * Canadian province rates are converted to USD/gallon by IFTA.
 */

export interface IftaJurisdiction {
  code: string;
  name: string;
  country: "US" | "CA";
}

/**
 * All 58 IFTA jurisdictions: 48 US states + 10 Canadian provinces
 */
export const IFTA_JURISDICTIONS: IftaJurisdiction[] = [
  // US States
  { code: "AL", name: "Alabama", country: "US" },
  { code: "AZ", name: "Arizona", country: "US" },
  { code: "AR", name: "Arkansas", country: "US" },
  { code: "CA", name: "California", country: "US" },
  { code: "CO", name: "Colorado", country: "US" },
  { code: "CT", name: "Connecticut", country: "US" },
  { code: "DE", name: "Delaware", country: "US" },
  { code: "FL", name: "Florida", country: "US" },
  { code: "GA", name: "Georgia", country: "US" },
  { code: "ID", name: "Idaho", country: "US" },
  { code: "IL", name: "Illinois", country: "US" },
  { code: "IN", name: "Indiana", country: "US" },
  { code: "IA", name: "Iowa", country: "US" },
  { code: "KS", name: "Kansas", country: "US" },
  { code: "KY", name: "Kentucky", country: "US" },
  { code: "LA", name: "Louisiana", country: "US" },
  { code: "ME", name: "Maine", country: "US" },
  { code: "MD", name: "Maryland", country: "US" },
  { code: "MA", name: "Massachusetts", country: "US" },
  { code: "MI", name: "Michigan", country: "US" },
  { code: "MN", name: "Minnesota", country: "US" },
  { code: "MS", name: "Mississippi", country: "US" },
  { code: "MO", name: "Missouri", country: "US" },
  { code: "MT", name: "Montana", country: "US" },
  { code: "NE", name: "Nebraska", country: "US" },
  { code: "NV", name: "Nevada", country: "US" },
  { code: "NH", name: "New Hampshire", country: "US" },
  { code: "NJ", name: "New Jersey", country: "US" },
  { code: "NM", name: "New Mexico", country: "US" },
  { code: "NY", name: "New York", country: "US" },
  { code: "NC", name: "North Carolina", country: "US" },
  { code: "ND", name: "North Dakota", country: "US" },
  { code: "OH", name: "Ohio", country: "US" },
  { code: "OK", name: "Oklahoma", country: "US" },
  { code: "OR", name: "Oregon", country: "US" },
  { code: "PA", name: "Pennsylvania", country: "US" },
  { code: "RI", name: "Rhode Island", country: "US" },
  { code: "SC", name: "South Carolina", country: "US" },
  { code: "SD", name: "South Dakota", country: "US" },
  { code: "TN", name: "Tennessee", country: "US" },
  { code: "TX", name: "Texas", country: "US" },
  { code: "UT", name: "Utah", country: "US" },
  { code: "VT", name: "Vermont", country: "US" },
  { code: "VA", name: "Virginia", country: "US" },
  { code: "WA", name: "Washington", country: "US" },
  { code: "WV", name: "West Virginia", country: "US" },
  { code: "WI", name: "Wisconsin", country: "US" },
  { code: "WY", name: "Wyoming", country: "US" },
  // Canadian Provinces
  { code: "AB", name: "Alberta", country: "CA" },
  { code: "BC", name: "British Columbia", country: "CA" },
  { code: "MB", name: "Manitoba", country: "CA" },
  { code: "NB", name: "New Brunswick", country: "CA" },
  { code: "NL", name: "Newfoundland", country: "CA" },
  { code: "NS", name: "Nova Scotia", country: "CA" },
  { code: "ON", name: "Ontario", country: "CA" },
  { code: "PE", name: "Prince Edward Island", country: "CA" },
  { code: "QC", name: "Quebec", country: "CA" },
  { code: "SK", name: "Saskatchewan", country: "CA" },
];

/**
 * Quarterly IFTA tax rates keyed by "{year}Q{quarter}" then jurisdiction code.
 * Rates in USD per gallon for diesel.
 */
export const IFTA_TAX_RATES: Record<string, Record<string, number>> = {
  "2026Q1": {
    // US States
    AL: 0.3100, AZ: 0.2600, AR: 0.2850, CA: 0.9710, CO: 0.3250,
    CT: 0.4890, DE: 0.2200, FL: 0.4027, GA: 0.3710, ID: 0.3200,
    IL: 0.7380, IN: 0.6100, IA: 0.3250, KS: 0.2600, KY: 0.2200,
    LA: 0.2000, ME: 0.3120, MD: 0.4675, MA: 0.2400, MI: 0.5240,
    MN: 0.3260, MS: 0.2100, MO: 0.2950, MT: 0.2975, NE: 0.3180,
    NV: 0.2700, NH: 0.2220, NJ: 0.5190, NM: 0.2100, NY: 0.3875,
    NC: 0.4100, ND: 0.2300, OH: 0.4700, OK: 0.1900, OR: 0.0000,
    PA: 0.7410, RI: 0.4000, SC: 0.2800, SD: 0.2800, TN: 0.2700,
    TX: 0.2000, UT: 0.3790, VT: 0.3100, VA: 0.3270, WA: 0.5840,
    WV: 0.3570, WI: 0.3290, WY: 0.2400,
    // Canadian Provinces (USD/gallon)
    AB: 0.3575, BC: 0.4125, MB: 0.3437, NB: 0.4248, NL: 0.2612,
    NS: 0.4235, ON: 0.2475, PE: 0.3891, QC: 0.5555, SK: 0.4125,
  },
};

/**
 * Get the jurisdiction name from a 2-letter code.
 */
export function getJurisdictionName(code: string): string {
  return IFTA_JURISDICTIONS.find((j) => j.code === code)?.name ?? code;
}

/**
 * Get the IFTA tax rate for a jurisdiction in a given quarter.
 * Falls back to the most recent available quarter if the requested one isn't loaded.
 */
export function getRate(jurisdiction: string, year: number, quarter: number): number {
  const key = `${year}Q${quarter}`;
  const rates = IFTA_TAX_RATES[key];
  if (rates && jurisdiction in rates) {
    return rates[jurisdiction];
  }

  // Fallback: try previous quarters
  const keys = Object.keys(IFTA_TAX_RATES).sort().reverse();
  for (const k of keys) {
    if (jurisdiction in IFTA_TAX_RATES[k]) {
      return IFTA_TAX_RATES[k][jurisdiction];
    }
  }

  return 0;
}

/**
 * Get all available rate periods (e.g., ["2026Q1"]).
 */
export function getAvailablePeriods(): string[] {
  return Object.keys(IFTA_TAX_RATES).sort().reverse();
}
