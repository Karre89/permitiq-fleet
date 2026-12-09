/**
 * UCR (Unified Carrier Registration) Fee Calculator
 *
 * UCR fees are based on fleet-size brackets and are set per registration
 * year by FMCSA rule on the UCR Board's recommendation.
 *
 * Source for every amount below: UCR Plan fee-bracket table,
 * https://plan.ucr.gov/fee-brackets/ (checked 2026-12-09). The 2027
 * amounts reflect the ~20% average increase in FMCSA's final rule,
 * Federal Register document 2026-17893.
 *
 * Earlier versions of this file used a table ($176 / $353 / $529 / ...)
 * that matched no published UCR schedule. Do not add a year here
 * without a published source.
 */

export interface UcrInput {
  fleetSize: number; // total number of vehicles
  carrierType: 'motor_carrier' | 'broker' | 'freight_forwarder' | 'leasing_company';
  /** UCR registration year to price. Defaults to the year currently open for registration. */
  registrationYear?: number;
  /** Reference date for the default registration year and due date (tests). */
  now?: Date;
}

export interface UcrResult {
  fee: number;
  bracket: string;
  bracketMin: number;
  bracketMax: number;
  carrierType: string;
  /** Registration year the fee applies to. */
  registrationYear: number;
  /** Registration year whose published table was used (differs only when the requested year is not published). */
  feeScheduleYear: number;
  dueDate: string;
  warnings: string[];
  savings: string | null; // tip for fleet size near bracket boundary
}

interface UcrBracket {
  min: number;
  max: number;
  fee: number;
  label: string;
}

const BRACKET_RANGES: Array<Omit<UcrBracket, 'fee'>> = [
  { min: 0, max: 2, label: '0-2 vehicles' },
  { min: 3, max: 5, label: '3-5 vehicles' },
  { min: 6, max: 20, label: '6-20 vehicles' },
  { min: 21, max: 100, label: '21-100 vehicles' },
  { min: 101, max: 1000, label: '101-1,000 vehicles' },
  { min: 1001, max: Infinity, label: '1,001+ vehicles' },
];

/** Published motor carrier fees per registration year, bracket B1..B6. */
export const UCR_FEES_BY_YEAR: Record<number, number[]> = {
  2026: [46, 138, 276, 963, 4592, 44836],
  2027: [55, 167, 333, 1163, 5548, 54165],
};

const PUBLISHED_YEARS = Object.keys(UCR_FEES_BY_YEAR).map(Number).sort((a, b) => a - b);

function bracketsFor(year: number): UcrBracket[] {
  const fees = UCR_FEES_BY_YEAR[year];
  return BRACKET_RANGES.map((r, i) => ({ ...r, fee: fees[i] }));
}

/** The published fee table closest to the requested year. */
export function ucrFeeScheduleYear(registrationYear: number): number {
  if (UCR_FEES_BY_YEAR[registrationYear]) return registrationYear;
  if (registrationYear < PUBLISHED_YEARS[0]) return PUBLISHED_YEARS[0];
  return PUBLISHED_YEARS[PUBLISHED_YEARS.length - 1];
}

/**
 * Registration year currently open. The UCR Plan opens registration for
 * year N on October 1 of year N-1 (plan.ucr.gov: "The 2027 Registration
 * Portal through the NRS opens October 1, 2026"), so from October on the
 * next year is the one to register for.
 */
export function currentUcrRegistrationYear(now: Date = new Date()): number {
  return now.getMonth() >= 9 ? now.getFullYear() + 1 : now.getFullYear();
}

/**
 * Registration for year N is due by December 31 of year N-1; states
 * enforce from January 1 of year N (UCR Board guidance, UCR Dispatch
 * January 2026, plan.ucr.gov).
 */
export function ucrDueDateForRegistrationYear(registrationYear: number): string {
  return `December 31, ${registrationYear - 1}`;
}

export function calculateUcr(input: UcrInput): UcrResult {
  const { fleetSize, carrierType } = input;
  const registrationYear = input.registrationYear ?? currentUcrRegistrationYear(input.now);
  const feeScheduleYear = ucrFeeScheduleYear(registrationYear);
  const brackets = bracketsFor(feeScheduleYear);
  const dueDate = ucrDueDateForRegistrationYear(registrationYear);
  const warnings: string[] = [];

  if (feeScheduleYear !== registrationYear) {
    warnings.push(
      `UCR fees for ${registrationYear} are not published in PermitIQ yet; this uses the ${feeScheduleYear} schedule. Confirm the amount at plan.ucr.gov before paying.`,
    );
  }

  // Non-motor carriers pay the base rate
  if (carrierType !== 'motor_carrier') {
    return {
      fee: brackets[0].fee,
      bracket: brackets[0].label,
      bracketMin: 0,
      bracketMax: 2,
      carrierType: carrierType.replace('_', ' '),
      registrationYear,
      feeScheduleYear,
      dueDate,
      warnings: [...warnings, `${carrierType.replace('_', ' ')}s pay the base rate regardless of fleet size`],
      savings: null,
    };
  }

  // Find the bracket
  const bracket = brackets.find(b => fleetSize >= b.min && fleetSize <= b.max);

  if (!bracket) {
    return {
      fee: brackets[brackets.length - 1].fee,
      bracket: 'Unknown',
      bracketMin: 0,
      bracketMax: 0,
      carrierType: 'motor carrier',
      registrationYear,
      feeScheduleYear,
      dueDate,
      warnings: [...warnings, 'Could not determine UCR bracket'],
      savings: null,
    };
  }

  // Check if near a bracket boundary (savings tip)
  let savings: string | null = null;
  const currentBracketIdx = brackets.indexOf(bracket);

  if (currentBracketIdx > 0) {
    const lowerBracket = brackets[currentBracketIdx - 1];
    const diff = fleetSize - lowerBracket.max;
    if (diff <= 2) {
      const savedAmount = bracket.fee - lowerBracket.fee;
      savings = `Reducing fleet by ${diff} vehicle${diff > 1 ? 's' : ''} to ${lowerBracket.max} would save $${savedAmount.toLocaleString()}/year (${lowerBracket.label} bracket)`;
    }
  }

  if (fleetSize === 0) {
    warnings.push('UCR registration is required even with 0 vehicles if you have operating authority');
  }

  return {
    fee: bracket.fee,
    bracket: bracket.label,
    bracketMin: bracket.min,
    bracketMax: bracket.max === Infinity ? 999999 : bracket.max,
    carrierType: 'motor carrier',
    registrationYear,
    feeScheduleYear,
    dueDate,
    warnings,
    savings,
  };
}

export function getUcrBrackets(registrationYear: number = currentUcrRegistrationYear()) {
  return bracketsFor(ucrFeeScheduleYear(registrationYear)).map(b => ({
    ...b,
    maxDisplay: b.max === Infinity ? '1,001+' : b.max.toLocaleString(),
  }));
}
