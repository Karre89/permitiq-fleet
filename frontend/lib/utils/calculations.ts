/**
 * Calculation utilities
 * Provides functions for various calculations (MPG, compliance metrics, etc.)
 */

/**
 * Calculates miles per gallon (MPG)
 *
 * @param miles - Miles driven
 * @param fuel - Fuel consumed in gallons
 * @returns MPG value or null if invalid
 */
export function calculateMPG(miles: number, fuel: number): number | null {
  if (fuel === 0 || isNaN(miles) || isNaN(fuel)) return null;
  return miles / fuel;
}

/**
 * Calculates fuel cost
 *
 * @param gallons - Gallons consumed
 * @param pricePerGallon - Price per gallon
 * @returns Total fuel cost
 */
export function calculateFuelCost(gallons: number, pricePerGallon: number): number {
  return gallons * pricePerGallon;
}

/**
 * Calculates cost per mile
 *
 * @param totalCost - Total cost
 * @param miles - Miles driven
 * @returns Cost per mile or null if invalid
 */
export function calculateCostPerMile(totalCost: number, miles: number): number | null {
  if (miles === 0 || isNaN(totalCost) || isNaN(miles)) return null;
  return totalCost / miles;
}

/**
 * Calculates average MPG for multiple trips
 *
 * @param trips - Array of trips with miles and fuel
 * @returns Average MPG
 */
export function calculateAverageMPG(
  trips: Array<{ miles: number; fuel: number }>
): number | null {
  if (!trips.length) return null;

  const totals = trips.reduce(
    (acc, trip) => ({
      miles: acc.miles + trip.miles,
      fuel: acc.fuel + trip.fuel,
    }),
    { miles: 0, fuel: 0 }
  );

  return calculateMPG(totals.miles, totals.fuel);
}

/**
 * Calculates percentage
 *
 * @param value - Value
 * @param total - Total
 * @returns Percentage (0-100)
 */
export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return (value / total) * 100;
}

/**
 * Calculates compliance score based on filing statuses
 *
 * @param filed - Number of filed items
 * @param total - Total number of items
 * @returns Compliance percentage (0-100)
 */
export function calculateComplianceScore(filed: number, total: number): number {
  if (total === 0) return 100;
  return calculatePercentage(filed, total);
}

/**
 * Aggregates mileage by state from ELD data
 *
 * @param data - Array of ELD records
 * @returns Map of state to total miles and fuel
 */
export function aggregateMileageByState(
  data: Array<{ state: string; miles: number; fuel: number }>
): Map<string, { miles: number; fuel: number; mpg: number }> {
  const stateMap = new Map<string, { miles: number; fuel: number; mpg: number }>();

  data.forEach((record) => {
    const state = record.state.toUpperCase();
    const existing = stateMap.get(state) || { miles: 0, fuel: 0, mpg: 0 };

    const newMiles = existing.miles + record.miles;
    const newFuel = existing.fuel + record.fuel;

    stateMap.set(state, {
      miles: newMiles,
      fuel: newFuel,
      mpg: calculateMPG(newMiles, newFuel) || 0,
    });
  });

  return stateMap;
}

/**
 * Calculates total miles from aggregated data
 *
 * @param stateData - Map of state aggregates
 * @returns Total miles
 */
export function calculateTotalMiles(
  stateData: Map<string, { miles: number; fuel: number }>
): number {
  let total = 0;
  for (const data of Array.from(stateData.values())) {
    total += data.miles;
  }
  return total;
}

/**
 * Calculates total fuel from aggregated data
 *
 * @param stateData - Map of state aggregates
 * @returns Total fuel
 */
export function calculateTotalFuel(
  stateData: Map<string, { miles: number; fuel: number }>
): number {
  let total = 0;
  for (const data of Array.from(stateData.values())) {
    total += data.fuel;
  }
  return total;
}

/**
 * Calculates quarterly due date based on month
 *
 * @param month - Month (0-11)
 * @param year - Year
 * @returns Due date ISO string
 */
export function calculateQuarterlyDueDate(month: number, year: number): string {
  const quarter = Math.floor(month / 3) + 1;
  const dueDates = {
    1: `${year}-04-30`,
    2: `${year}-07-31`,
    3: `${year}-10-31`,
    4: `${year + 1}-01-31`,
  };
  return dueDates[quarter as 1 | 2 | 3 | 4];
}

/**
 * Calculates annual due date
 *
 * @param year - Year
 * @returns Due date ISO string (Dec 31 of the year)
 */
export function calculateAnnualDueDate(year: number): string {
  return `${year}-12-31`;
}

/**
 * Calculates growth rate between two values
 *
 * @param current - Current value
 * @param previous - Previous value
 * @returns Growth rate as percentage
 */
export function calculateGrowthRate(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

/**
 * Calculates moving average
 *
 * @param values - Array of values
 * @param period - Period for moving average
 * @returns Array of moving average values
 */
export function calculateMovingAverage(values: number[], period: number): number[] {
  if (period <= 0 || values.length < period) return [];

  const result: number[] = [];

  for (let i = period - 1; i < values.length; i++) {
    const sum = values.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    result.push(sum / period);
  }

  return result;
}

/**
 * Rounds to specified decimal places
 *
 * @param value - Value to round
 * @param decimals - Number of decimal places
 * @returns Rounded value
 */
export function roundTo(value: number, decimals: number): number {
  const multiplier = Math.pow(10, decimals);
  return Math.round(value * multiplier) / multiplier;
}

/**
 * Clamps a value between min and max
 *
 * @param value - Value to clamp
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns Clamped value
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
