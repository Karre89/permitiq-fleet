/**
 * UCR (Unified Carrier Registration) Fee Calculator
 *
 * UCR fees are based on fleet size brackets.
 * Rates are set annually by the UCR Board.
 * 2025/2026 rates used below.
 */

export interface UcrInput {
  fleetSize: number; // total number of vehicles
  carrierType: 'motor_carrier' | 'broker' | 'freight_forwarder' | 'leasing_company';
}

export interface UcrResult {
  fee: number;
  bracket: string;
  bracketMin: number;
  bracketMax: number;
  carrierType: string;
  dueDate: string;
  warnings: string[];
  savings: string | null; // tip for fleet size near bracket boundary
}

// 2025/2026 UCR fee brackets for motor carriers
// Brokers/freight forwarders/leasing companies pay the 0-2 vehicle rate
const UCR_BRACKETS = [
  { min: 0, max: 2, fee: 176, label: '0-2 vehicles' },
  { min: 3, max: 5, fee: 353, label: '3-5 vehicles' },
  { min: 6, max: 20, fee: 529, label: '6-20 vehicles' },
  { min: 21, max: 100, fee: 1764, label: '21-100 vehicles' },
  { min: 101, max: 1000, fee: 5295, label: '101-1,000 vehicles' },
  { min: 1001, max: Infinity, fee: 58950, label: '1,001+ vehicles' },
];

export function calculateUcr(input: UcrInput): UcrResult {
  const { fleetSize, carrierType } = input;
  const warnings: string[] = [];

  // Non-motor carriers pay the base rate
  if (carrierType !== 'motor_carrier') {
    return {
      fee: UCR_BRACKETS[0].fee,
      bracket: UCR_BRACKETS[0].label,
      bracketMin: 0,
      bracketMax: 2,
      carrierType: carrierType.replace('_', ' '),
      dueDate: getUcrDueDate(),
      warnings: [`${carrierType.replace('_', ' ')}s pay the base rate regardless of fleet size`],
      savings: null,
    };
  }

  // Find the bracket
  const bracket = UCR_BRACKETS.find(b => fleetSize >= b.min && fleetSize <= b.max);

  if (!bracket) {
    return {
      fee: UCR_BRACKETS[UCR_BRACKETS.length - 1].fee,
      bracket: 'Unknown',
      bracketMin: 0,
      bracketMax: 0,
      carrierType: 'motor carrier',
      dueDate: getUcrDueDate(),
      warnings: ['Could not determine UCR bracket'],
      savings: null,
    };
  }

  // Check if near a bracket boundary (savings tip)
  let savings: string | null = null;
  const currentBracketIdx = UCR_BRACKETS.indexOf(bracket);

  if (currentBracketIdx > 0) {
    const lowerBracket = UCR_BRACKETS[currentBracketIdx - 1];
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
    dueDate: getUcrDueDate(),
    warnings,
    savings,
  };
}

function getUcrDueDate(): string {
  const now = new Date();
  const year = now.getMonth() >= 9 ? now.getFullYear() + 1 : now.getFullYear();
  // UCR registration for the following year opens Oct 1, due by Dec 31
  return `December 31, ${year}`;
}

export function getUcrBrackets() {
  return UCR_BRACKETS.map(b => ({
    ...b,
    maxDisplay: b.max === Infinity ? '1,001+' : b.max.toLocaleString(),
  }));
}
