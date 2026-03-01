/**
 * Form 2290 — Heavy Highway Vehicle Use Tax Calculator
 *
 * Annual IRS tax for vehicles with taxable gross weight >= 55,000 lbs.
 * Tax year: July 1 to June 30.
 * Due: August 31 for vehicles used in July.
 * Partial-year rates for vehicles first used after July.
 */

export interface Form2290Input {
  vehicles: Form2290Vehicle[];
}

export interface Form2290Vehicle {
  id?: string;
  description: string; // e.g. "2022 Peterbilt 579"
  taxableGrossWeight: number; // lbs
  firstUsedMonth: number; // 1-12 (July=7)
  isSuspended: boolean; // < 5,000 miles (7,500 for farm vehicles)
  isLogging: boolean; // logging vehicle (< 5,000 miles exempt)
}

export interface Form2290VehicleResult {
  description: string;
  weightCategory: string;
  annualTax: number;
  prorated: boolean;
  proratedTax: number;
  suspended: boolean;
  months: number;
}

export interface Form2290Result {
  totalTax: number;
  vehicleResults: Form2290VehicleResult[];
  taxYear: string;
  dueDate: string;
  vehicleCount: number;
  suspendedCount: number;
  warnings: string[];
}

// 2290 tax table: taxable gross weight -> annual tax
// Weight categories in 1,000 lb increments from 55,000 to 75,000+
const TAX_TABLE: { minWeight: number; maxWeight: number; tax: number; label: string }[] = [
  { minWeight: 55000, maxWeight: 55999, tax: 100, label: '55,000 lbs' },
  { minWeight: 56000, maxWeight: 56999, tax: 122, label: '56,000 lbs' },
  { minWeight: 57000, maxWeight: 57999, tax: 144, label: '57,000 lbs' },
  { minWeight: 58000, maxWeight: 58999, tax: 166, label: '58,000 lbs' },
  { minWeight: 59000, maxWeight: 59999, tax: 188, label: '59,000 lbs' },
  { minWeight: 60000, maxWeight: 60999, tax: 210, label: '60,000 lbs' },
  { minWeight: 61000, maxWeight: 61999, tax: 232, label: '61,000 lbs' },
  { minWeight: 62000, maxWeight: 62999, tax: 254, label: '62,000 lbs' },
  { minWeight: 63000, maxWeight: 63999, tax: 276, label: '63,000 lbs' },
  { minWeight: 64000, maxWeight: 64999, tax: 298, label: '64,000 lbs' },
  { minWeight: 65000, maxWeight: 65999, tax: 320, label: '65,000 lbs' },
  { minWeight: 66000, maxWeight: 66999, tax: 342, label: '66,000 lbs' },
  { minWeight: 67000, maxWeight: 67999, tax: 364, label: '67,000 lbs' },
  { minWeight: 68000, maxWeight: 68999, tax: 386, label: '68,000 lbs' },
  { minWeight: 69000, maxWeight: 69999, tax: 408, label: '69,000 lbs' },
  { minWeight: 70000, maxWeight: 70999, tax: 430, label: '70,000 lbs' },
  { minWeight: 71000, maxWeight: 71999, tax: 452, label: '71,000 lbs' },
  { minWeight: 72000, maxWeight: 72999, tax: 474, label: '72,000 lbs' },
  { minWeight: 73000, maxWeight: 73999, tax: 496, label: '73,000 lbs' },
  { minWeight: 74000, maxWeight: 74999, tax: 518, label: '74,000 lbs' },
  { minWeight: 75000, maxWeight: Infinity, tax: 550, label: '75,000+ lbs' },
];

function getAnnualTax(weight: number): { tax: number; label: string } {
  const entry = TAX_TABLE.find(t => weight >= t.minWeight && weight <= t.maxWeight);
  return entry || { tax: 0, label: 'Under 55,000 lbs (exempt)' };
}

// Proration: vehicles first used after July pay partial year
// Tax year is July (month 7) through June (month 6)
function getMonthsRemaining(firstUsedMonth: number): number {
  // July=7 -> 12 months, Aug=8 -> 11, ... June=6 -> 1
  if (firstUsedMonth >= 7) return 12 - (firstUsedMonth - 7);
  return 6 - firstUsedMonth + 1; // Jan=6, Feb=5, ... Jun=1
}

export function calculateForm2290(input: Form2290Input): Form2290Result {
  const { vehicles } = input;
  const warnings: string[] = [];
  const vehicleResults: Form2290VehicleResult[] = [];
  let totalTax = 0;
  let suspendedCount = 0;

  for (const vehicle of vehicles) {
    const { taxableGrossWeight, firstUsedMonth, isSuspended, description } = vehicle;

    if (taxableGrossWeight < 55000) {
      vehicleResults.push({
        description,
        weightCategory: 'Under 55,000 lbs',
        annualTax: 0,
        prorated: false,
        proratedTax: 0,
        suspended: false,
        months: 0,
      });
      warnings.push(`${description}: Under 55,000 lbs — not subject to 2290 tax`);
      continue;
    }

    if (isSuspended) {
      suspendedCount++;
      vehicleResults.push({
        description,
        weightCategory: getAnnualTax(taxableGrossWeight).label,
        annualTax: 0,
        prorated: false,
        proratedTax: 0,
        suspended: true,
        months: 0,
      });
      continue;
    }

    const { tax: annualTax, label } = getAnnualTax(taxableGrossWeight);
    const months = getMonthsRemaining(firstUsedMonth);
    const prorated = months < 12;
    const proratedTax = prorated ? Math.round((annualTax * months) / 12) : annualTax;

    vehicleResults.push({
      description,
      weightCategory: label,
      annualTax,
      prorated,
      proratedTax,
      suspended: false,
      months,
    });

    totalTax += proratedTax;
  }

  // Determine tax year and due date
  const now = new Date();
  const taxYearStart = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  const taxYear = `July ${taxYearStart} – June ${taxYearStart + 1}`;
  const dueDate = `August 31, ${taxYearStart}`;

  if (vehicles.length === 0) {
    warnings.push('Add at least one vehicle to calculate');
  }

  if (suspendedCount > 0) {
    warnings.push(`${suspendedCount} vehicle${suspendedCount > 1 ? 's' : ''} with suspended tax (< 5,000 miles). Still must file Form 2290.`);
  }

  return {
    totalTax,
    vehicleResults,
    taxYear,
    dueDate,
    vehicleCount: vehicles.length,
    suspendedCount,
    warnings,
  };
}

export function getTaxTable() {
  return TAX_TABLE;
}
