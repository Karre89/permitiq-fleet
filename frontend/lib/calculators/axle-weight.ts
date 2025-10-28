/**
 * Load & Axle Configuration Calculator
 * Determines permit requirements based on load dimensions and weight
 */

export interface LoadSpecs {
  width: number;        // feet
  height: number;       // feet
  length: number;       // feet
  weight: number;       // pounds
  axleCount: number;
  axleSpacing?: number; // inches between axles
  states: string[];     // 2-letter state codes
}

export interface PermitRequirement {
  type: 'oversize' | 'overweight' | 'superload' | 'none';
  category: string;
  required: boolean;
  cost: number;
  reason: string;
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
  };
}

// Federal and state maximums
const FEDERAL_LIMITS = {
  width: 8.5,      // feet
  height: 13.5,    // feet (varies by state, but 13.5 is common)
  length: 53,      // feet for trailer
  weight: 80000,   // pounds (gross vehicle weight)
  singleAxle: 20000,
  tandemAxle: 34000
};

// State-specific permit costs (sample data - expand as needed)
const STATE_PERMIT_COSTS = {
  TX: {
    oversizeWidth: 150,     // 8.6-12 ft
    oversizeWide: 250,      // 12-14 ft
    oversizeExtraWide: 500, // 14+ ft
    overweight: 100,        // 80K-90K lbs
    overweightHeavy: 200,   // 90K-120K lbs
    superload: 1000         // 120K+ lbs
  },
  FL: {
    oversizeWidth: 125,
    oversizeWide: 225,
    oversizeExtraWide: 450,
    overweight: 125,
    overweightHeavy: 225,
    superload: 1200
  },
  GA: {
    oversizeWidth: 125,
    oversizeWide: 200,
    oversizeExtraWide: 400,
    overweight: 100,
    overweightHeavy: 200,
    superload: 1000
  },
  CA: {
    oversizeWidth: 200,
    oversizeWide: 350,
    oversizeExtraWide: 600,
    overweight: 150,
    overweightHeavy: 300,
    superload: 1500
  },
  OH: {
    oversizeWidth: 100,
    oversizeWide: 175,
    oversizeExtraWide: 350,
    overweight: 75,
    overweightHeavy: 175,
    superload: 900
  },
  PA: {
    oversizeWidth: 125,
    oversizeWide: 225,
    oversizeExtraWide: 450,
    overweight: 100,
    overweightHeavy: 200,
    superload: 1100
  },
  // Add more states as needed
  DEFAULT: {
    oversizeWidth: 125,
    oversizeWide: 225,
    oversizeExtraWide: 450,
    overweight: 100,
    overweightHeavy: 200,
    superload: 1000
  }
};

/**
 * Calculate width permit requirements
 */
function checkWidth(width: number, state: string): PermitRequirement {
  const costs = STATE_PERMIT_COSTS[state as keyof typeof STATE_PERMIT_COSTS] || STATE_PERMIT_COSTS.DEFAULT;

  if (width <= FEDERAL_LIMITS.width) {
    return {
      type: 'none',
      category: 'width',
      required: false,
      cost: 0,
      reason: `Width ${width}' is within legal limit (${FEDERAL_LIMITS.width}')`
    };
  }

  if (width <= 12) {
    return {
      type: 'oversize',
      category: 'width',
      required: true,
      cost: costs.oversizeWidth,
      reason: `Width ${width}' requires oversize permit (${FEDERAL_LIMITS.width}'-12')`
    };
  }

  if (width <= 14) {
    return {
      type: 'oversize',
      category: 'width',
      required: true,
      cost: costs.oversizeWide,
      reason: `Width ${width}' requires wide load permit (12'-14')`
    };
  }

  return {
    type: 'superload',
    category: 'width',
    required: true,
    cost: costs.oversizeExtraWide,
    reason: `Width ${width}' requires extra-wide/superload permit (14'+)`
  };
}

/**
 * Calculate height permit requirements
 */
function checkHeight(height: number, state: string): PermitRequirement {
  const costs = STATE_PERMIT_COSTS[state as keyof typeof STATE_PERMIT_COSTS] || STATE_PERMIT_COSTS.DEFAULT;

  if (height <= FEDERAL_LIMITS.height) {
    return {
      type: 'none',
      category: 'height',
      required: false,
      cost: 0,
      reason: `Height ${height}' is within legal limit (${FEDERAL_LIMITS.height}')`
    };
  }

  if (height <= 15) {
    return {
      type: 'oversize',
      category: 'height',
      required: true,
      cost: costs.oversizeWidth,
      reason: `Height ${height}' requires overheight permit (${FEDERAL_LIMITS.height}'-15')`
    };
  }

  return {
    type: 'superload',
    category: 'height',
    required: true,
    cost: costs.oversizeExtraWide,
    reason: `Height ${height}' requires superload permit (15'+). Route survey required.`
  };
}

/**
 * Calculate length permit requirements
 */
function checkLength(length: number, state: string): PermitRequirement {
  const costs = STATE_PERMIT_COSTS[state as keyof typeof STATE_PERMIT_COSTS] || STATE_PERMIT_COSTS.DEFAULT;

  if (length <= FEDERAL_LIMITS.length) {
    return {
      type: 'none',
      category: 'length',
      required: false,
      cost: 0,
      reason: `Length ${length}' is within legal limit (${FEDERAL_LIMITS.length}')`
    };
  }

  if (length <= 65) {
    return {
      type: 'oversize',
      category: 'length',
      required: true,
      cost: costs.oversizeWidth,
      reason: `Length ${length}' requires overlength permit (${FEDERAL_LIMITS.length}'-65')`
    };
  }

  return {
    type: 'superload',
    category: 'length',
    required: true,
    cost: costs.oversizeExtraWide,
    reason: `Length ${length}' requires superload permit (65'+)`
  };
}

/**
 * Calculate weight permit requirements
 */
function checkWeight(weight: number, state: string): PermitRequirement {
  const costs = STATE_PERMIT_COSTS[state as keyof typeof STATE_PERMIT_COSTS] || STATE_PERMIT_COSTS.DEFAULT;

  if (weight <= FEDERAL_LIMITS.weight) {
    return {
      type: 'none',
      category: 'weight',
      required: false,
      cost: 0,
      reason: `Weight ${weight.toLocaleString()} lbs is within legal limit (${FEDERAL_LIMITS.weight.toLocaleString()} lbs)`
    };
  }

  if (weight <= 90000) {
    return {
      type: 'overweight',
      category: 'weight',
      required: true,
      cost: costs.overweight,
      reason: `Weight ${weight.toLocaleString()} lbs requires overweight permit (80K-90K lbs)`
    };
  }

  if (weight <= 120000) {
    return {
      type: 'overweight',
      category: 'weight',
      required: true,
      cost: costs.overweightHeavy,
      reason: `Weight ${weight.toLocaleString()} lbs requires heavy overweight permit (90K-120K lbs)`
    };
  }

  return {
    type: 'superload',
    category: 'weight',
    required: true,
    cost: costs.superload,
    reason: `Weight ${weight.toLocaleString()} lbs requires superload permit (120K+ lbs)`
  };
}

/**
 * Check axle configuration compliance
 */
function checkAxleConfiguration(weight: number, axleCount: number, axleSpacing?: number): {
  compliant: boolean;
  warnings: string[];
  recommendations: string[];
} {
  const warnings: string[] = [];
  const recommendations: string[] = [];
  let compliant = true;

  // Calculate weight per axle
  const weightPerAxle = weight / axleCount;

  // Check single axle limit
  if (axleCount === 1 && weight > FEDERAL_LIMITS.singleAxle) {
    compliant = false;
    warnings.push(`Single axle weight ${weight.toLocaleString()} lbs exceeds limit (${FEDERAL_LIMITS.singleAxle.toLocaleString()} lbs)`);
    recommendations.push('Add at least one more axle to distribute weight');
  }

  // Check tandem axle limit
  if (axleCount === 2 && weight > FEDERAL_LIMITS.tandemAxle) {
    compliant = false;
    warnings.push(`Tandem axle weight ${weight.toLocaleString()} lbs exceeds limit (${FEDERAL_LIMITS.tandemAxle.toLocaleString()} lbs)`);
    recommendations.push('Add additional axles or reduce load weight');
  }

  // General axle weight check
  if (weightPerAxle > 12000) {
    warnings.push(`Average weight per axle (${Math.round(weightPerAxle).toLocaleString()} lbs) is high`);
    recommendations.push('Consider adding more axles to distribute weight more evenly');
  }

  // Axle spacing check (if provided)
  if (axleSpacing && axleSpacing < 48) {
    warnings.push(`Axle spacing ${axleSpacing}" is less than recommended 48" minimum`);
    recommendations.push('Increase axle spacing to improve weight distribution');
  }

  // Recommend axle count based on weight
  const recommendedAxles = Math.ceil(weight / 12000);
  if (axleCount < recommendedAxles) {
    recommendations.push(`Consider using ${recommendedAxles} axles for optimal weight distribution`);
  }

  return { compliant, warnings, recommendations };
}

/**
 * Main calculation function
 */
export function calculateAxleWeight(specs: LoadSpecs): AxleWeightResult {
  const { width, height, length, weight, axleCount, axleSpacing, states } = specs;

  // Initialize results
  const requirements: PermitRequirement[] = [];
  const warnings: string[] = [];
  const recommendations: string[] = [];
  let totalCost = 0;

  // Check each state
  states.forEach(state => {
    const widthReq = checkWidth(width, state);
    const heightReq = checkHeight(height, state);
    const lengthReq = checkLength(length, state);
    const weightReq = checkWeight(weight, state);

    // Add state-specific requirements
    if (widthReq.required) {
      requirements.push({ ...widthReq, reason: `${state}: ${widthReq.reason}` });
      totalCost += widthReq.cost;
    }

    if (heightReq.required) {
      requirements.push({ ...heightReq, reason: `${state}: ${heightReq.reason}` });
      totalCost += heightReq.cost;
    }

    if (lengthReq.required) {
      requirements.push({ ...lengthReq, reason: `${state}: ${lengthReq.reason}` });
      totalCost += lengthReq.cost;
    }

    if (weightReq.required) {
      requirements.push({ ...weightReq, reason: `${state}: ${weightReq.reason}` });
      totalCost += weightReq.cost;
    }
  });

  // Check axle configuration
  const axleCheck = checkAxleConfiguration(weight, axleCount, axleSpacing);
  warnings.push(...axleCheck.warnings);
  recommendations.push(...axleCheck.recommendations);

  // Determine overall permit type
  const hasSuperload = requirements.some(r => r.type === 'superload');
  const hasOversize = requirements.some(r => r.type === 'oversize');
  const hasOverweight = requirements.some(r => r.type === 'overweight');

  let permitType = 'Standard Load (No Permit Required)';
  if (hasSuperload) {
    permitType = 'Superload Permit Required';
    warnings.push('Superload requires route survey and possible escort vehicles');
    recommendations.push('Allow 5-7 business days for permit processing');
  } else if (hasOversize && hasOverweight) {
    permitType = 'Oversize & Overweight Permit Required';
    recommendations.push('Allow 3-5 business days for permit processing');
  } else if (hasOversize) {
    permitType = 'Oversize Permit Required';
    recommendations.push('Allow 2-3 business days for permit processing');
  } else if (hasOverweight) {
    permitType = 'Overweight Permit Required';
    recommendations.push('Allow 2-3 business days for permit processing');
  }

  // Build breakdown
  const breakdown = {
    widthStatus: width <= FEDERAL_LIMITS.width ? '✅ Legal' : `⚠️ Oversize (${width}')`,
    heightStatus: height <= FEDERAL_LIMITS.height ? '✅ Legal' : `⚠️ Overheight (${height}')`,
    lengthStatus: length <= FEDERAL_LIMITS.length ? '✅ Legal' : `⚠️ Overlength (${length}')`,
    weightStatus: weight <= FEDERAL_LIMITS.weight ? '✅ Legal' : `⚠️ Overweight (${weight.toLocaleString()} lbs)`,
    axleStatus: axleCheck.compliant ? '✅ Compliant' : '⚠️ Check Configuration'
  };

  // Add general recommendations
  if (requirements.length === 0) {
    recommendations.push('This load meets all federal weight and dimension limits');
    recommendations.push('No special permits required for transport');
  } else {
    recommendations.push(`File permits in ${states.join(', ')} before transport`);
  }

  return {
    isCompliant: requirements.length === 0 && axleCheck.compliant,
    permitRequired: requirements.length > 0,
    permitType,
    estimatedCost: totalCost,
    requirements,
    warnings,
    recommendations,
    breakdown
  };
}

/**
 * Get permit cost estimate for a specific state
 */
export function getStatePermitCost(state: string): typeof STATE_PERMIT_COSTS.DEFAULT {
  return STATE_PERMIT_COSTS[state as keyof typeof STATE_PERMIT_COSTS] || STATE_PERMIT_COSTS.DEFAULT;
}

/**
 * Get all supported states
 */
export function getSupportedStates(): string[] {
  return Object.keys(STATE_PERMIT_COSTS).filter(s => s !== 'DEFAULT');
}
