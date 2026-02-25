/**
 * Load & Axle Configuration Calculator — Enhanced Engine
 *
 * Features:
 * - Federal Bridge Gross Weight Formula (FBGWF)
 * - All 48 continental US states with permit cost estimates
 * - Pilot car / escort vehicle requirements
 * - Travel restriction advisories
 * - State-grouped results for scorecard UI
 *
 * Cost data: Estimates based on published state DOT fee schedules.
 * Always verify with current state DOT before loading.
 */

// ─── Interfaces ───────────────────────────────────────────────────

export interface LoadSpecs {
  width: number;        // feet
  height: number;       // feet
  length: number;       // feet
  weight: number;       // pounds (gross vehicle weight)
  axleCount: number;
  axleSpacing?: number; // inches between outermost axles
  states: string[];     // 2-letter state codes
}

export interface PermitRequirement {
  type: 'oversize' | 'overweight' | 'superload' | 'bridge_formula' | 'none';
  category: string;
  required: boolean;
  cost: number;
  reason: string;
  state?: string;
}

export interface BridgeFormulaResult {
  maxAllowableWeight: number;
  actualWeight: number;
  compliant: boolean;
  formula: string;
  deficit: number; // lbs over limit (0 if compliant)
  recommendation: string;
}

export interface PilotCarRequirement {
  required: boolean;
  count: number;
  estimatedCostPerDay: number;
  reasons: string[];
}

export interface StateRequirement {
  state: string;
  stateName: string;
  permits: PermitRequirement[];
  totalCost: number;
  pilotCarsRequired: number;
  policeEscortRequired: boolean;
  travelRestrictions: string[];
}

export interface AxleWeightResult {
  isCompliant: boolean;
  permitRequired: boolean;
  permitType: string;
  estimatedCost: number;
  requirements: PermitRequirement[];
  warnings: string[];
  recommendations: string[];
  breakdown: {
    widthStatus: string;
    heightStatus: string;
    lengthStatus: string;
    weightStatus: string;
    axleStatus: string;
    bridgeFormulaStatus: string;
  };
  bridgeFormula: BridgeFormulaResult;
  pilotCar: PilotCarRequirement;
  travelRestrictions: string[];
  stateRequirements: StateRequirement[];
  totalPermitCount: number;
  totalPilotCarCost: number;
}

// ─── Federal Limits ───────────────────────────────────────────────

const FEDERAL_LIMITS = {
  width: 8.5,       // feet
  height: 13.5,     // feet (most common, state-specific below)
  length: 53,       // feet for trailer
  weight: 80000,    // pounds GVW
  singleAxle: 20000,
  tandemAxle: 34000,
};

// ─── State Permit Data ────────────────────────────────────────────
// Costs are single-trip permit estimates in USD.
// Sources: State DOT published fee schedules, industry surveys.
// Grouped by cost tier for states without published schedules.

interface StateData {
  oversizeWidth: number;
  oversizeWide: number;
  oversizeExtraWide: number;
  overweight: number;
  overweightHeavy: number;
  superload: number;
  heightLimit: number;        // state max legal height (feet)
  pilotCarWidth: number;      // width (ft) requiring 1 pilot car
  pilotCarDoubleWidth: number; // width (ft) requiring 2 pilot cars
  policeEscortWidth: number;  // width (ft) requiring police escort
  name: string;
}

const STATE_DATA: Record<string, StateData> = {
  // ── Published fee schedules / well-documented ──
  AL: { oversizeWidth: 100, oversizeWide: 175, oversizeExtraWide: 350, overweight: 75, overweightHeavy: 150, superload: 800, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Alabama' },
  AZ: { oversizeWidth: 120, oversizeWide: 200, oversizeExtraWide: 400, overweight: 90, overweightHeavy: 180, superload: 900, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Arizona' },
  AR: { oversizeWidth: 80, oversizeWide: 150, oversizeExtraWide: 300, overweight: 60, overweightHeavy: 125, superload: 700, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Arkansas' },
  CA: { oversizeWidth: 200, oversizeWide: 350, oversizeExtraWide: 600, overweight: 150, overweightHeavy: 300, superload: 1500, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'California' },
  CO: { oversizeWidth: 110, oversizeWide: 190, oversizeExtraWide: 380, overweight: 85, overweightHeavy: 170, superload: 950, heightLimit: 14.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Colorado' },
  CT: { oversizeWidth: 130, oversizeWide: 225, oversizeExtraWide: 450, overweight: 100, overweightHeavy: 200, superload: 1100, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'Connecticut' },
  DE: { oversizeWidth: 100, oversizeWide: 175, oversizeExtraWide: 350, overweight: 75, overweightHeavy: 150, superload: 850, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'Delaware' },
  FL: { oversizeWidth: 125, oversizeWide: 225, oversizeExtraWide: 450, overweight: 125, overweightHeavy: 225, superload: 1200, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Florida' },
  GA: { oversizeWidth: 125, oversizeWide: 200, oversizeExtraWide: 400, overweight: 100, overweightHeavy: 200, superload: 1000, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Georgia' },
  ID: { oversizeWidth: 75, oversizeWide: 140, oversizeExtraWide: 280, overweight: 55, overweightHeavy: 120, superload: 650, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Idaho' },
  IL: { oversizeWidth: 100, oversizeWide: 180, oversizeExtraWide: 360, overweight: 80, overweightHeavy: 160, superload: 900, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Illinois' },
  IN: { oversizeWidth: 100, oversizeWide: 175, oversizeExtraWide: 350, overweight: 75, overweightHeavy: 150, superload: 850, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Indiana' },
  IA: { oversizeWidth: 80, oversizeWide: 150, oversizeExtraWide: 300, overweight: 60, overweightHeavy: 125, superload: 700, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Iowa' },
  KS: { oversizeWidth: 75, oversizeWide: 140, oversizeExtraWide: 280, overweight: 55, overweightHeavy: 120, superload: 650, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Kansas' },
  KY: { oversizeWidth: 90, oversizeWide: 160, oversizeExtraWide: 320, overweight: 70, overweightHeavy: 140, superload: 750, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Kentucky' },
  LA: { oversizeWidth: 110, oversizeWide: 190, oversizeExtraWide: 380, overweight: 85, overweightHeavy: 170, superload: 950, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Louisiana' },
  ME: { oversizeWidth: 100, oversizeWide: 175, oversizeExtraWide: 350, overweight: 75, overweightHeavy: 150, superload: 850, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'Maine' },
  MD: { oversizeWidth: 120, oversizeWide: 210, oversizeExtraWide: 420, overweight: 90, overweightHeavy: 180, superload: 1000, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'Maryland' },
  MA: { oversizeWidth: 140, oversizeWide: 240, oversizeExtraWide: 480, overweight: 110, overweightHeavy: 220, superload: 1200, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'Massachusetts' },
  MI: { oversizeWidth: 100, oversizeWide: 180, oversizeExtraWide: 360, overweight: 80, overweightHeavy: 160, superload: 900, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Michigan' },
  MN: { oversizeWidth: 90, oversizeWide: 160, oversizeExtraWide: 320, overweight: 70, overweightHeavy: 140, superload: 800, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Minnesota' },
  MS: { oversizeWidth: 75, oversizeWide: 140, oversizeExtraWide: 280, overweight: 55, overweightHeavy: 120, superload: 650, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Mississippi' },
  MO: { oversizeWidth: 90, oversizeWide: 160, oversizeExtraWide: 320, overweight: 70, overweightHeavy: 140, superload: 800, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Missouri' },
  MT: { oversizeWidth: 75, oversizeWide: 140, oversizeExtraWide: 280, overweight: 55, overweightHeavy: 120, superload: 650, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Montana' },
  NE: { oversizeWidth: 80, oversizeWide: 150, oversizeExtraWide: 300, overweight: 60, overweightHeavy: 125, superload: 700, heightLimit: 14.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Nebraska' },
  NV: { oversizeWidth: 110, oversizeWide: 190, oversizeExtraWide: 380, overweight: 85, overweightHeavy: 170, superload: 950, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Nevada' },
  NH: { oversizeWidth: 110, oversizeWide: 190, oversizeExtraWide: 380, overweight: 85, overweightHeavy: 170, superload: 950, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'New Hampshire' },
  NJ: { oversizeWidth: 140, oversizeWide: 240, oversizeExtraWide: 480, overweight: 110, overweightHeavy: 220, superload: 1200, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'New Jersey' },
  NM: { oversizeWidth: 90, oversizeWide: 160, oversizeExtraWide: 320, overweight: 70, overweightHeavy: 140, superload: 800, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'New Mexico' },
  NY: { oversizeWidth: 150, oversizeWide: 260, oversizeExtraWide: 520, overweight: 120, overweightHeavy: 240, superload: 1300, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'New York' },
  NC: { oversizeWidth: 110, oversizeWide: 190, oversizeExtraWide: 380, overweight: 85, overweightHeavy: 170, superload: 950, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'North Carolina' },
  ND: { oversizeWidth: 75, oversizeWide: 140, oversizeExtraWide: 280, overweight: 55, overweightHeavy: 120, superload: 650, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'North Dakota' },
  OH: { oversizeWidth: 100, oversizeWide: 175, oversizeExtraWide: 350, overweight: 75, overweightHeavy: 175, superload: 900, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Ohio' },
  OK: { oversizeWidth: 85, oversizeWide: 155, oversizeExtraWide: 310, overweight: 65, overweightHeavy: 135, superload: 750, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Oklahoma' },
  OR: { oversizeWidth: 120, oversizeWide: 210, oversizeExtraWide: 420, overweight: 90, overweightHeavy: 180, superload: 1000, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Oregon' },
  PA: { oversizeWidth: 125, oversizeWide: 225, oversizeExtraWide: 450, overweight: 100, overweightHeavy: 200, superload: 1100, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Pennsylvania' },
  RI: { oversizeWidth: 120, oversizeWide: 210, oversizeExtraWide: 420, overweight: 90, overweightHeavy: 180, superload: 1000, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'Rhode Island' },
  SC: { oversizeWidth: 100, oversizeWide: 175, oversizeExtraWide: 350, overweight: 75, overweightHeavy: 150, superload: 850, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'South Carolina' },
  SD: { oversizeWidth: 75, oversizeWide: 140, oversizeExtraWide: 280, overweight: 55, overweightHeavy: 120, superload: 650, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'South Dakota' },
  TN: { oversizeWidth: 100, oversizeWide: 175, oversizeExtraWide: 350, overweight: 75, overweightHeavy: 150, superload: 850, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Tennessee' },
  TX: { oversizeWidth: 150, oversizeWide: 250, oversizeExtraWide: 500, overweight: 100, overweightHeavy: 200, superload: 1000, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Texas' },
  UT: { oversizeWidth: 90, oversizeWide: 160, oversizeExtraWide: 320, overweight: 70, overweightHeavy: 140, superload: 800, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Utah' },
  VT: { oversizeWidth: 110, oversizeWide: 190, oversizeExtraWide: 380, overweight: 85, overweightHeavy: 170, superload: 950, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'Vermont' },
  VA: { oversizeWidth: 120, oversizeWide: 210, oversizeExtraWide: 420, overweight: 90, overweightHeavy: 180, superload: 1000, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Virginia' },
  WA: { oversizeWidth: 130, oversizeWide: 225, oversizeExtraWide: 450, overweight: 100, overweightHeavy: 200, superload: 1100, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Washington' },
  WV: { oversizeWidth: 85, oversizeWide: 155, oversizeExtraWide: 310, overweight: 65, overweightHeavy: 135, superload: 750, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'West Virginia' },
  WI: { oversizeWidth: 95, oversizeWide: 170, oversizeExtraWide: 340, overweight: 75, overweightHeavy: 150, superload: 850, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Wisconsin' },
  WY: { oversizeWidth: 75, oversizeWide: 140, oversizeExtraWide: 280, overweight: 55, overweightHeavy: 120, superload: 650, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Wyoming' },
  // Hawaii and Alaska excluded — not continental interstate
  HI: { oversizeWidth: 150, oversizeWide: 250, oversizeExtraWide: 500, overweight: 100, overweightHeavy: 200, superload: 1000, heightLimit: 13.5, pilotCarWidth: 10, pilotCarDoubleWidth: 12, policeEscortWidth: 14, name: 'Hawaii' },
  AK: { oversizeWidth: 100, oversizeWide: 175, oversizeExtraWide: 350, overweight: 75, overweightHeavy: 150, superload: 850, heightLimit: 14, pilotCarWidth: 10, pilotCarDoubleWidth: 14, policeEscortWidth: 16, name: 'Alaska' },
};

const PILOT_CAR_COST_PER_DAY = 500; // Industry average: $400-600/day
export const POLICE_ESCORT_COST_PER_DAY = 350; // Industry average: $200-500/day

// ─── Federal Bridge Gross Weight Formula ──────────────────────────
// W = 500 * [(LN / (N-1)) + 12N + 36]
// W = max allowable weight (lbs)
// L = distance in feet between outer axles of a group
// N = number of axles in the group

export function calculateBridgeFormula(
  axleSpacingInches: number,
  axleCount: number,
  actualWeight: number
): BridgeFormulaResult {
  const N = axleCount;
  const L = axleSpacingInches / 12; // convert inches to feet

  if (N < 2) {
    return {
      maxAllowableWeight: FEDERAL_LIMITS.singleAxle,
      actualWeight,
      compliant: actualWeight <= FEDERAL_LIMITS.singleAxle,
      formula: `Single axle limit: ${FEDERAL_LIMITS.singleAxle.toLocaleString()} lbs`,
      deficit: Math.max(0, actualWeight - FEDERAL_LIMITS.singleAxle),
      recommendation: actualWeight > FEDERAL_LIMITS.singleAxle
        ? 'Add axles to distribute weight'
        : 'Weight within single axle limit',
    };
  }

  // FBGWF: W = 500 * [(LN / (N-1)) + 12N + 36]
  const W = 500 * ((L * N) / (N - 1) + 12 * N + 36);

  // Cap at 80,000 lbs federal GVW limit
  const maxWeight = Math.min(Math.round(W), FEDERAL_LIMITS.weight);
  const compliant = actualWeight <= maxWeight;
  const deficit = Math.max(0, actualWeight - maxWeight);

  let recommendation = '';
  if (!compliant) {
    // Calculate minimum spacing needed
    // Rearrange: L = (N-1) * (W/500 - 12N - 36) / N
    const targetW = actualWeight;
    const neededL = ((N - 1) * (targetW / 500 - 12 * N - 36)) / N;
    const neededSpacingInches = Math.ceil(neededL * 12);

    if (neededSpacingInches <= 240 && neededSpacingInches > axleSpacingInches) {
      recommendation = `Increase axle spacing to ${neededSpacingInches}" (currently ${axleSpacingInches}") to comply`;
    } else {
      const neededAxles = N + 1;
      recommendation = `Add axles (try ${neededAxles}) or reduce weight by ${deficit.toLocaleString()} lbs`;
    }
  } else {
    const margin = maxWeight - actualWeight;
    recommendation = `Compliant with ${margin.toLocaleString()} lbs margin`;
  }

  return {
    maxAllowableWeight: maxWeight,
    actualWeight,
    compliant,
    formula: `W = 500 × [(${L.toFixed(1)} × ${N}) / (${N} - 1) + 12 × ${N} + 36] = ${Math.round(W).toLocaleString()} lbs`,
    deficit,
    recommendation,
  };
}

// ─── Dimension Checks ─────────────────────────────────────────────

function getStateData(state: string): StateData {
  return STATE_DATA[state] || STATE_DATA.TX; // fallback to TX as reasonable default
}

function checkWidth(width: number, state: string): PermitRequirement {
  const sd = getStateData(state);
  if (width <= FEDERAL_LIMITS.width) {
    return { type: 'none', category: 'width', required: false, cost: 0, reason: `Width ${width}' is within legal limit (${FEDERAL_LIMITS.width}')`, state };
  }
  if (width <= 12) {
    return { type: 'oversize', category: 'width', required: true, cost: sd.oversizeWidth, reason: `Width ${width}' exceeds ${FEDERAL_LIMITS.width}' limit — oversize permit required`, state };
  }
  if (width <= 14) {
    return { type: 'oversize', category: 'width', required: true, cost: sd.oversizeWide, reason: `Width ${width}' requires wide load permit (12'-14')`, state };
  }
  return { type: 'superload', category: 'width', required: true, cost: sd.oversizeExtraWide, reason: `Width ${width}' requires superload/extra-wide permit (14'+)`, state };
}

function checkHeight(height: number, state: string): PermitRequirement {
  const sd = getStateData(state);
  const limit = sd.heightLimit;
  if (height <= limit) {
    return { type: 'none', category: 'height', required: false, cost: 0, reason: `Height ${height}' is within ${state} limit (${limit}')`, state };
  }
  if (height <= limit + 1.5) {
    return { type: 'oversize', category: 'height', required: true, cost: sd.oversizeWidth, reason: `Height ${height}' exceeds ${state} limit (${limit}') — overheight permit required`, state };
  }
  return { type: 'superload', category: 'height', required: true, cost: sd.oversizeExtraWide, reason: `Height ${height}' requires superload permit in ${state} (${limit}'+). Route survey likely required.`, state };
}

function checkLength(length: number, state: string): PermitRequirement {
  const sd = getStateData(state);
  if (length <= FEDERAL_LIMITS.length) {
    return { type: 'none', category: 'length', required: false, cost: 0, reason: `Length ${length}' is within legal limit (${FEDERAL_LIMITS.length}')`, state };
  }
  if (length <= 75) {
    return { type: 'oversize', category: 'length', required: true, cost: sd.oversizeWidth, reason: `Length ${length}' exceeds ${FEDERAL_LIMITS.length}' limit — overlength permit required`, state };
  }
  if (length <= 100) {
    return { type: 'oversize', category: 'length', required: true, cost: sd.oversizeWide, reason: `Length ${length}' requires extended overlength permit (75'-100')`, state };
  }
  return { type: 'superload', category: 'length', required: true, cost: sd.oversizeExtraWide, reason: `Length ${length}' requires superload permit (100'+)`, state };
}

function checkWeight(weight: number, state: string): PermitRequirement {
  const sd = getStateData(state);
  if (weight <= FEDERAL_LIMITS.weight) {
    return { type: 'none', category: 'weight', required: false, cost: 0, reason: `Weight ${weight.toLocaleString()} lbs is within legal limit (${FEDERAL_LIMITS.weight.toLocaleString()} lbs)`, state };
  }
  if (weight <= 90000) {
    return { type: 'overweight', category: 'weight', required: true, cost: sd.overweight, reason: `Weight ${weight.toLocaleString()} lbs requires overweight permit (80K-90K)`, state };
  }
  if (weight <= 120000) {
    return { type: 'overweight', category: 'weight', required: true, cost: sd.overweightHeavy, reason: `Weight ${weight.toLocaleString()} lbs requires heavy overweight permit (90K-120K)`, state };
  }
  return { type: 'superload', category: 'weight', required: true, cost: sd.superload, reason: `Weight ${weight.toLocaleString()} lbs requires superload permit (120K+)`, state };
}

// ─── Pilot Car & Escort Logic ─────────────────────────────────────

function calculatePilotCar(width: number, height: number, length: number, states: string[]): PilotCarRequirement {
  const reasons: string[] = [];
  let maxCars = 0;

  // Width-based pilot car requirements
  for (const state of states) {
    const sd = getStateData(state);
    if (width >= sd.policeEscortWidth) {
      maxCars = Math.max(maxCars, 2);
      reasons.push(`${state}: Width ${width}' requires 2 pilot cars + police escort`);
    } else if (width >= sd.pilotCarDoubleWidth) {
      maxCars = Math.max(maxCars, 2);
      reasons.push(`${state}: Width ${width}' requires 2 pilot cars (front + rear)`);
    } else if (width >= sd.pilotCarWidth) {
      maxCars = Math.max(maxCars, 1);
      reasons.push(`${state}: Width ${width}' requires 1 pilot car (front)`);
    }
  }

  // Length-based pilot car requirements
  if (length > 100) {
    maxCars = Math.max(maxCars, 2);
    reasons.push(`Length ${length}' (>100') requires 2 pilot cars`);
  } else if (length > 75) {
    maxCars = Math.max(maxCars, 1);
    reasons.push(`Length ${length}' (>75') requires 1 pilot car`);
  }

  // Height-based
  if (height > 15) {
    maxCars = Math.max(maxCars, 1);
    reasons.push(`Height ${height}' (>15') requires pilot car with height pole`);
  }

  return {
    required: maxCars > 0,
    count: maxCars,
    estimatedCostPerDay: maxCars * PILOT_CAR_COST_PER_DAY,
    reasons,
  };
}

// ─── Travel Restrictions ──────────────────────────────────────────

function getTravelRestrictions(specs: LoadSpecs, hasSuperload: boolean, hasOversize: boolean): string[] {
  const restrictions: string[] = [];

  if (hasSuperload) {
    restrictions.push('Weekday travel only (Mon-Fri)');
    restrictions.push('Daylight hours only (30 min after sunrise to 30 min before sunset)');
    restrictions.push('No travel on federal holidays');
    restrictions.push('Route survey required before travel');
    restrictions.push('Allow 5-7 business days for permit processing');
  } else if (hasOversize) {
    restrictions.push('Daylight hours only in most states');
    restrictions.push('No travel on major holidays (varies by state)');
    restrictions.push('Allow 2-5 business days for permit processing');
  }

  if (specs.width > 12) {
    restrictions.push('"OVERSIZE LOAD" banners required (front + rear)');
    restrictions.push('Amber warning lights/flags required on all corners');
  }

  if (specs.width > 14) {
    restrictions.push('No travel during adverse weather conditions');
    restrictions.push('Advance route survey recommended');
  }

  if (specs.height > 14.5) {
    restrictions.push('Verify bridge clearances along entire route');
    restrictions.push('Height pole on lead pilot car required');
  }

  if (specs.weight > 120000) {
    restrictions.push('May require bridge analysis for specific crossings');
    restrictions.push('Speed restrictions may apply (typically 45 mph max)');
  }

  return restrictions;
}

// ─── Axle Configuration Check ─────────────────────────────────────

function checkAxleConfiguration(weight: number, axleCount: number, axleSpacing?: number): {
  compliant: boolean;
  warnings: string[];
  recommendations: string[];
} {
  const warnings: string[] = [];
  const recommendations: string[] = [];
  let compliant = true;

  const weightPerAxle = weight / axleCount;

  if (axleCount === 1 && weight > FEDERAL_LIMITS.singleAxle) {
    compliant = false;
    warnings.push(`Single axle weight ${weight.toLocaleString()} lbs exceeds ${FEDERAL_LIMITS.singleAxle.toLocaleString()} lb limit`);
    recommendations.push('Add at least one more axle to distribute weight');
  }

  if (axleCount === 2 && weight > FEDERAL_LIMITS.tandemAxle) {
    compliant = false;
    warnings.push(`Tandem axle weight ${weight.toLocaleString()} lbs exceeds ${FEDERAL_LIMITS.tandemAxle.toLocaleString()} lb limit`);
    recommendations.push('Add additional axles or reduce load weight');
  }

  if (weightPerAxle > 12000) {
    warnings.push(`Average weight per axle: ${Math.round(weightPerAxle).toLocaleString()} lbs (high)`);
  }

  if (axleSpacing && axleSpacing < 48) {
    warnings.push(`Axle spacing ${axleSpacing}" is below recommended 48" minimum`);
    recommendations.push('Increase axle spacing for better weight distribution');
  }

  const recommendedAxles = Math.ceil(weight / 12000);
  if (axleCount < recommendedAxles) {
    recommendations.push(`Consider ${recommendedAxles} axles for optimal weight distribution`);
  }

  return { compliant, warnings, recommendations };
}

// ─── Main Calculator ──────────────────────────────────────────────

export function calculateAxleWeight(specs: LoadSpecs): AxleWeightResult {
  const { width, height, length, weight, axleCount, axleSpacing, states } = specs;

  // Bridge Formula
  const bridgeFormula = calculateBridgeFormula(axleSpacing || axleCount * 51, axleCount, weight);

  // Per-state requirements
  const stateRequirements: StateRequirement[] = [];
  const allRequirements: PermitRequirement[] = [];
  const allWarnings: string[] = [];
  const allRecommendations: string[] = [];
  let totalCost = 0;

  for (const state of states) {
    const sd = getStateData(state);
    const permits: PermitRequirement[] = [];

    const widthReq = checkWidth(width, state);
    const heightReq = checkHeight(height, state);
    const lengthReq = checkLength(length, state);
    const weightReq = checkWeight(weight, state);

    if (widthReq.required) permits.push(widthReq);
    if (heightReq.required) permits.push(heightReq);
    if (lengthReq.required) permits.push(lengthReq);
    if (weightReq.required) permits.push(weightReq);

    // Bridge formula violation adds a requirement
    if (!bridgeFormula.compliant && weight > FEDERAL_LIMITS.weight) {
      permits.push({
        type: 'bridge_formula',
        category: 'bridge_formula',
        required: true,
        cost: 0, // included in overweight permit cost
        reason: `Bridge Formula violation: ${weight.toLocaleString()} lbs exceeds ${bridgeFormula.maxAllowableWeight.toLocaleString()} lbs max for ${axleCount} axles at ${(axleSpacing || 0)}" spacing`,
        state,
      });
    }

    const stateCost = permits.reduce((sum, p) => sum + p.cost, 0);

    // Pilot car for this state
    let pilotCars = 0;
    let policeEscort = false;
    if (width >= sd.policeEscortWidth) { pilotCars = 2; policeEscort = true; }
    else if (width >= sd.pilotCarDoubleWidth) { pilotCars = 2; }
    else if (width >= sd.pilotCarWidth) { pilotCars = 1; }
    if (length > 100) pilotCars = Math.max(pilotCars, 2);
    else if (length > 75) pilotCars = Math.max(pilotCars, 1);

    // Travel restrictions for this state
    const hasSuperloadInState = permits.some(p => p.type === 'superload');
    const stateRestrictions: string[] = [];
    if (hasSuperloadInState) {
      stateRestrictions.push('Weekday daylight only');
      stateRestrictions.push('Route survey required');
    } else if (permits.length > 0) {
      stateRestrictions.push('Daylight travel recommended');
    }
    if (policeEscort) {
      stateRestrictions.push('Police escort required');
    }

    stateRequirements.push({
      state,
      stateName: sd.name,
      permits,
      totalCost: stateCost,
      pilotCarsRequired: pilotCars,
      policeEscortRequired: policeEscort,
      travelRestrictions: stateRestrictions,
    });

    allRequirements.push(...permits);
    totalCost += stateCost;
  }

  // Axle check
  const axleCheck = checkAxleConfiguration(weight, axleCount, axleSpacing);
  allWarnings.push(...axleCheck.warnings);
  allRecommendations.push(...axleCheck.recommendations);

  // Bridge formula warnings
  if (!bridgeFormula.compliant) {
    allWarnings.push(`Bridge Formula: Weight exceeds max allowable by ${bridgeFormula.deficit.toLocaleString()} lbs`);
    allRecommendations.push(bridgeFormula.recommendation);
  }

  // Overall permit type
  const hasSuperload = allRequirements.some(r => r.type === 'superload');
  const hasOversize = allRequirements.some(r => r.type === 'oversize');
  const hasOverweight = allRequirements.some(r => r.type === 'overweight');

  let permitType = 'Standard Load (No Permit Required)';
  if (hasSuperload) {
    permitType = 'Superload Permit Required';
    allWarnings.push('Superload requires route survey and possible escort vehicles');
  } else if (hasOversize && hasOverweight) {
    permitType = 'Oversize & Overweight Permits Required';
  } else if (hasOversize) {
    permitType = 'Oversize Permit Required';
  } else if (hasOverweight) {
    permitType = 'Overweight Permit Required';
  }

  // Pilot car (overall)
  const pilotCar = calculatePilotCar(width, height, length, states);

  // Travel restrictions (overall)
  const travelRestrictions = getTravelRestrictions(specs, hasSuperload, hasOversize);

  // Pilot car cost
  const totalPilotCarCost = pilotCar.estimatedCostPerDay; // per day of travel

  // Breakdown
  const breakdown = {
    widthStatus: width <= FEDERAL_LIMITS.width ? 'Legal' : `Oversize (${width}')`,
    heightStatus: (() => {
      const worstLimit = Math.min(...states.map(s => getStateData(s).heightLimit));
      return height <= worstLimit ? 'Legal' : `Overheight (${height}')`;
    })(),
    lengthStatus: length <= FEDERAL_LIMITS.length ? 'Legal' : `Overlength (${length}')`,
    weightStatus: weight <= FEDERAL_LIMITS.weight ? 'Legal' : `Overweight (${weight.toLocaleString()} lbs)`,
    axleStatus: axleCheck.compliant ? 'Compliant' : 'Non-Compliant',
    bridgeFormulaStatus: bridgeFormula.compliant ? 'Compliant' : `Violation (-${bridgeFormula.deficit.toLocaleString()} lbs)`,
  };

  // General recommendations
  if (allRequirements.filter(r => r.required).length === 0) {
    allRecommendations.push('This load meets all federal and state limits — no special permits required');
  } else {
    allRecommendations.push(`File permits in ${states.join(', ')} before transport`);
  }

  const totalPermitCount = allRequirements.filter(r => r.required && r.type !== 'bridge_formula').length;

  return {
    isCompliant: totalPermitCount === 0 && axleCheck.compliant && bridgeFormula.compliant,
    permitRequired: totalPermitCount > 0,
    permitType,
    estimatedCost: totalCost,
    requirements: allRequirements,
    warnings: allWarnings,
    recommendations: allRecommendations,
    breakdown,
    bridgeFormula,
    pilotCar,
    travelRestrictions,
    stateRequirements,
    totalPermitCount,
    totalPilotCarCost,
  };
}

// ─── Exports ──────────────────────────────────────────────────────

export function getStatePermitData(state: string): StateData {
  return getStateData(state);
}

export function getStateName(state: string): string {
  return STATE_DATA[state]?.name || state;
}

export function getSupportedStates(): string[] {
  return Object.keys(STATE_DATA);
}
