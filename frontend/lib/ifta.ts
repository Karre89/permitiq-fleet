/**
 * IFTA Calculation Engine
 *
 * Core IFTA return calculation logic. This is the moat — 58 jurisdictions,
 * quarterly rate changes, per-gallon tax math that nobody's vibe-coding.
 *
 * IFTA Formula per jurisdiction:
 *   1. fleetMPG = totalMiles / totalGallons
 *   2. taxableGallons = jurisdictionMiles / fleetMPG
 *   3. netTaxableGallons = taxableGallons - purchasedGallons
 *   4. taxDue = netTaxableGallons × taxRate
 */

import { getRate, getJurisdictionName } from "./ifta-rates";

export interface IftaMileageInput {
  jurisdiction: string;
  miles: number;
  fuel_gallons: number;
}

export interface IftaJurisdictionLine {
  jurisdiction: string;
  jurisdictionName: string;
  totalMiles: number;
  taxableMiles: number;
  taxableGallons: number;
  purchasedGallons: number;
  netTaxableGallons: number;
  taxRate: number;
  taxDue: number;
}

export interface IftaReturn {
  quarter: number;
  year: number;
  totalMiles: number;
  totalGallons: number;
  fleetMPG: number;
  jurisdictions: IftaJurisdictionLine[];
  totalTaxDue: number;
  totalRefund: number;
  netBalance: number;
}

/**
 * Calculate a full IFTA return from per-jurisdiction mileage/fuel data.
 *
 * @param data - Array of { jurisdiction, miles, fuel_gallons } per jurisdiction
 * @param quarter - Quarter number (1-4)
 * @param year - Tax year
 * @returns Full IFTA return breakdown
 */
export function calculateIftaReturn(
  data: IftaMileageInput[],
  quarter: number,
  year: number,
): IftaReturn {
  // Fleet totals
  const totalMiles = data.reduce((sum, d) => sum + d.miles, 0);
  const totalGallons = data.reduce((sum, d) => sum + d.fuel_gallons, 0);
  const fleetMPG = totalGallons > 0 ? totalMiles / totalGallons : 0;

  // Per-jurisdiction calculations
  const jurisdictions: IftaJurisdictionLine[] = data
    .filter((d) => d.miles > 0 || d.fuel_gallons > 0)
    .map((d) => {
      const taxableMiles = d.miles;
      const taxableGallons = fleetMPG > 0 ? taxableMiles / fleetMPG : 0;
      const purchasedGallons = d.fuel_gallons;
      const netTaxableGallons = taxableGallons - purchasedGallons;
      const taxRate = getRate(d.jurisdiction, year, quarter);
      const taxDue = netTaxableGallons * taxRate;

      return {
        jurisdiction: d.jurisdiction,
        jurisdictionName: getJurisdictionName(d.jurisdiction),
        totalMiles: taxableMiles,
        taxableMiles,
        taxableGallons: round(taxableGallons, 3),
        purchasedGallons: round(purchasedGallons, 3),
        netTaxableGallons: round(netTaxableGallons, 3),
        taxRate,
        taxDue: round(taxDue, 2),
      };
    })
    .sort((a, b) => a.jurisdiction.localeCompare(b.jurisdiction));

  // Totals
  const totalTaxDue = jurisdictions
    .filter((j) => j.taxDue > 0)
    .reduce((sum, j) => sum + j.taxDue, 0);
  const totalRefund = Math.abs(
    jurisdictions
      .filter((j) => j.taxDue < 0)
      .reduce((sum, j) => sum + j.taxDue, 0),
  );
  const netBalance = round(totalTaxDue - totalRefund, 2);

  return {
    quarter,
    year,
    totalMiles: round(totalMiles, 2),
    totalGallons: round(totalGallons, 3),
    fleetMPG: round(fleetMPG, 2),
    jurisdictions,
    totalTaxDue: round(totalTaxDue, 2),
    totalRefund: round(totalRefund, 2),
    netBalance,
  };
}

function round(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}
