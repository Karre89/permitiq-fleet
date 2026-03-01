/**
 * IRP (International Registration Plan) Fee Calculator
 *
 * IRP fees are apportioned based on the percentage of miles
 * driven in each state. Each state sets its own base rate.
 * Total fee = sum of (state_rate * percentage_of_miles_in_state)
 */

export interface IrpInput {
  totalMiles: number;
  stateMiles: Record<string, number>; // state -> miles in that state
  vehicleWeight: number; // lbs GVW
  vehicleYear: number;
  vehicleType: 'truck' | 'tractor' | 'bus';
  fleetSize: number;
}

export interface IrpStateBreakdown {
  state: string;
  stateName: string;
  miles: number;
  percentage: number;
  baseRate: number;
  apportionedFee: number;
}

export interface IrpResult {
  totalFee: number;
  stateBreakdowns: IrpStateBreakdown[];
  totalMiles: number;
  baseState: string;
  registrationYear: string;
  warnings: string[];
}

// State IRP base rates (approximate annual registration fee for 80,000 lb GVW truck)
// Rates vary by weight class — these are for the common 80K class
const STATE_IRP_RATES: Record<string, { rate: number; name: string }> = {
  AL: { rate: 975, name: 'Alabama' }, AK: { rate: 850, name: 'Alaska' },
  AZ: { rate: 1050, name: 'Arizona' }, AR: { rate: 900, name: 'Arkansas' },
  CA: { rate: 1800, name: 'California' }, CO: { rate: 1000, name: 'Colorado' },
  CT: { rate: 1200, name: 'Connecticut' }, DE: { rate: 950, name: 'Delaware' },
  FL: { rate: 1100, name: 'Florida' }, GA: { rate: 1050, name: 'Georgia' },
  ID: { rate: 850, name: 'Idaho' }, IL: { rate: 1150, name: 'Illinois' },
  IN: { rate: 1000, name: 'Indiana' }, IA: { rate: 900, name: 'Iowa' },
  KS: { rate: 875, name: 'Kansas' }, KY: { rate: 950, name: 'Kentucky' },
  LA: { rate: 1000, name: 'Louisiana' }, ME: { rate: 950, name: 'Maine' },
  MD: { rate: 1100, name: 'Maryland' }, MA: { rate: 1300, name: 'Massachusetts' },
  MI: { rate: 1100, name: 'Michigan' }, MN: { rate: 1000, name: 'Minnesota' },
  MS: { rate: 850, name: 'Mississippi' }, MO: { rate: 950, name: 'Missouri' },
  MT: { rate: 850, name: 'Montana' }, NE: { rate: 900, name: 'Nebraska' },
  NV: { rate: 1000, name: 'Nevada' }, NH: { rate: 1050, name: 'New Hampshire' },
  NJ: { rate: 1350, name: 'New Jersey' }, NM: { rate: 900, name: 'New Mexico' },
  NY: { rate: 1400, name: 'New York' }, NC: { rate: 1050, name: 'North Carolina' },
  ND: { rate: 850, name: 'North Dakota' }, OH: { rate: 1050, name: 'Ohio' },
  OK: { rate: 900, name: 'Oklahoma' }, OR: { rate: 1100, name: 'Oregon' },
  PA: { rate: 1150, name: 'Pennsylvania' }, RI: { rate: 1100, name: 'Rhode Island' },
  SC: { rate: 975, name: 'South Carolina' }, SD: { rate: 850, name: 'South Dakota' },
  TN: { rate: 975, name: 'Tennessee' }, TX: { rate: 1200, name: 'Texas' },
  UT: { rate: 950, name: 'Utah' }, VT: { rate: 1000, name: 'Vermont' },
  VA: { rate: 1100, name: 'Virginia' }, WA: { rate: 1150, name: 'Washington' },
  WV: { rate: 900, name: 'West Virginia' }, WI: { rate: 1000, name: 'Wisconsin' },
  WY: { rate: 850, name: 'Wyoming' },
};

// Weight multiplier: heavier vehicles pay more
function getWeightMultiplier(weight: number): number {
  if (weight <= 26000) return 0.4;
  if (weight <= 40000) return 0.6;
  if (weight <= 60000) return 0.8;
  if (weight <= 80000) return 1.0;
  if (weight <= 100000) return 1.2;
  return 1.4; // 100K+
}

export function calculateIrp(input: IrpInput): IrpResult {
  const { totalMiles, stateMiles, vehicleWeight } = input;
  const warnings: string[] = [];

  // Calculate actual total from state miles
  const actualTotal = Object.values(stateMiles).reduce((sum, m) => sum + m, 0);

  if (Math.abs(actualTotal - totalMiles) > 100) {
    warnings.push(`State miles (${actualTotal.toLocaleString()}) don't match total miles (${totalMiles.toLocaleString()}). Using state miles sum.`);
  }

  const milesTotal = actualTotal || totalMiles;
  const weightMultiplier = getWeightMultiplier(vehicleWeight);

  // Calculate per-state apportioned fees
  const breakdowns: IrpStateBreakdown[] = [];

  for (const [state, miles] of Object.entries(stateMiles)) {
    if (miles <= 0) continue;

    const stateData = STATE_IRP_RATES[state];
    if (!stateData) {
      warnings.push(`Unknown state: ${state}`);
      continue;
    }

    const percentage = milesTotal > 0 ? (miles / milesTotal) * 100 : 0;
    const baseRate = stateData.rate * weightMultiplier;
    const apportionedFee = Math.round((baseRate * percentage) / 100);

    breakdowns.push({
      state,
      stateName: stateData.name,
      miles,
      percentage: Math.round(percentage * 10) / 10,
      baseRate: Math.round(baseRate),
      apportionedFee,
    });
  }

  // Sort by fee descending
  breakdowns.sort((a, b) => b.apportionedFee - a.apportionedFee);

  const totalFee = breakdowns.reduce((sum, b) => sum + b.apportionedFee, 0);

  // Find base state (highest mileage)
  const baseState = breakdowns.length > 0 ? breakdowns.reduce((a, b) => a.miles > b.miles ? a : b).state : '';

  if (breakdowns.length < 2) {
    warnings.push('IRP requires operation in at least 2 states. Single-state carriers use state registration instead.');
  }

  const currentYear = new Date().getFullYear();

  return {
    totalFee,
    stateBreakdowns: breakdowns,
    totalMiles: milesTotal,
    baseState,
    registrationYear: `${currentYear}-${currentYear + 1}`,
    warnings,
  };
}

export function getIrpStateNames(): Record<string, string> {
  const names: Record<string, string> = {};
  for (const [code, data] of Object.entries(STATE_IRP_RATES)) {
    names[code] = data.name;
  }
  return names;
}
