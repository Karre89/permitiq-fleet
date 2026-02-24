/**
 * Samsara Fleet API Client
 *
 * Handles communication with Samsara's REST API for:
 * - Vehicle listing
 * - IFTA jurisdiction mileage reports
 *
 * Docs: https://developers.samsara.com
 */

const SAMSARA_BASE_URL = "https://api.samsara.com";

interface SamsaraVehicle {
  id: string;
  name: string;
  vin?: string;
  make?: string;
  model?: string;
  year?: number;
}

interface SamsaraIftaJurisdiction {
  jurisdiction: string;
  distanceMeters: number;
}

interface SamsaraIftaVehicleRow {
  vehicle: { id: string; name: string };
  jurisdictions: SamsaraIftaJurisdiction[];
}

export interface SamsaraIftaResult {
  vehicleName: string;
  jurisdictions: Array<{
    state: string;
    miles: number;
  }>;
}

/**
 * Validate a Samsara API token by listing vehicles.
 */
export async function validateSamsaraToken(
  apiToken: string,
): Promise<{ valid: boolean; vehicleCount: number; error?: string }> {
  try {
    const res = await fetch(`${SAMSARA_BASE_URL}/fleet/vehicles?limit=1`, {
      headers: {
        Authorization: `Bearer ${apiToken}`,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return { valid: false, vehicleCount: 0, error: "Invalid API token" };
      }
      return { valid: false, vehicleCount: 0, error: `API returned ${res.status}` };
    }

    const data = await res.json();
    return { valid: true, vehicleCount: data.pagination?.total || data.data?.length || 0 };
  } catch (err: unknown) {
    return {
      valid: false,
      vehicleCount: 0,
      error: err instanceof Error ? err.message : "Connection failed",
    };
  }
}

/**
 * List all vehicles from Samsara.
 */
export async function listSamsaraVehicles(
  apiToken: string,
): Promise<SamsaraVehicle[]> {
  const vehicles: SamsaraVehicle[] = [];
  let cursor: string | undefined;

  do {
    const url = new URL(`${SAMSARA_BASE_URL}/fleet/vehicles`);
    url.searchParams.set("limit", "100");
    if (cursor) url.searchParams.set("after", cursor);

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${apiToken}`,
        Accept: "application/json",
      },
    });

    if (!res.ok) throw new Error(`Samsara API error: ${res.status}`);

    const data = await res.json();
    for (const v of data.data || []) {
      vehicles.push({
        id: v.id,
        name: v.name,
        vin: v.vin,
        make: v.make,
        model: v.model,
        year: v.year,
      });
    }

    cursor = data.pagination?.hasNextPage ? data.pagination.endCursor : undefined;
  } while (cursor);

  return vehicles;
}

/**
 * Fetch IFTA jurisdiction mileage from Samsara for a given quarter.
 * Uses the dedicated /fleet/reports/ifta/vehicle endpoint.
 */
export async function fetchSamsaraIfta(
  apiToken: string,
  quarter: number,
  year: number,
): Promise<SamsaraIftaResult[]> {
  const { startTime, endTime } = getQuarterDateRange(quarter, year);

  const results: SamsaraIftaResult[] = [];
  let cursor: string | undefined;

  do {
    const url = new URL(`${SAMSARA_BASE_URL}/fleet/reports/ifta/vehicle`);
    url.searchParams.set("startTime", startTime);
    url.searchParams.set("endTime", endTime);
    if (cursor) url.searchParams.set("after", cursor);

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${apiToken}`,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Samsara IFTA API error ${res.status}: ${body}`);
    }

    const data = await res.json();

    for (const row of (data.data || []) as SamsaraIftaVehicleRow[]) {
      const jurisdictions = (row.jurisdictions || [])
        .filter((j) => j.distanceMeters > 0)
        .map((j) => ({
          state: normalizeJurisdiction(j.jurisdiction),
          miles: metersToMiles(j.distanceMeters),
        }));

      if (jurisdictions.length > 0) {
        results.push({
          vehicleName: row.vehicle?.name || "Unknown",
          jurisdictions,
        });
      }
    }

    cursor = data.pagination?.hasNextPage ? data.pagination.endCursor : undefined;
  } while (cursor);

  return results;
}

/**
 * Get ISO date range for an IFTA quarter.
 */
function getQuarterDateRange(
  quarter: number,
  year: number,
): { startTime: string; endTime: string } {
  const startMonths: Record<number, number> = { 1: 0, 2: 3, 3: 6, 4: 9 };
  const startMonth = startMonths[quarter] ?? 0;

  const start = new Date(Date.UTC(year, startMonth, 1));
  const end = new Date(Date.UTC(year, startMonth + 3, 1));

  return {
    startTime: start.toISOString(),
    endTime: end.toISOString(),
  };
}

/**
 * Convert meters to miles.
 */
function metersToMiles(meters: number): number {
  return Math.round((meters / 1609.344) * 100) / 100;
}

/**
 * Normalize Samsara jurisdiction codes to 2-letter state/province codes.
 * Samsara may return "California" or "CA" — handle both.
 */
function normalizeJurisdiction(jurisdiction: string): string {
  const trimmed = jurisdiction.trim().toUpperCase();
  if (trimmed.length === 2) return trimmed;

  const nameToCode: Record<string, string> = {
    ALABAMA: "AL", ALASKA: "AK", ARIZONA: "AZ", ARKANSAS: "AR",
    CALIFORNIA: "CA", COLORADO: "CO", CONNECTICUT: "CT", DELAWARE: "DE",
    FLORIDA: "FL", GEORGIA: "GA", HAWAII: "HI", IDAHO: "ID",
    ILLINOIS: "IL", INDIANA: "IN", IOWA: "IA", KANSAS: "KS",
    KENTUCKY: "KY", LOUISIANA: "LA", MAINE: "ME", MARYLAND: "MD",
    MASSACHUSETTS: "MA", MICHIGAN: "MI", MINNESOTA: "MN", MISSISSIPPI: "MS",
    MISSOURI: "MO", MONTANA: "MT", NEBRASKA: "NE", NEVADA: "NV",
    "NEW HAMPSHIRE": "NH", "NEW JERSEY": "NJ", "NEW MEXICO": "NM",
    "NEW YORK": "NY", "NORTH CAROLINA": "NC", "NORTH DAKOTA": "ND",
    OHIO: "OH", OKLAHOMA: "OK", OREGON: "OR", PENNSYLVANIA: "PA",
    "RHODE ISLAND": "RI", "SOUTH CAROLINA": "SC", "SOUTH DAKOTA": "SD",
    TENNESSEE: "TN", TEXAS: "TX", UTAH: "UT", VERMONT: "VT",
    VIRGINIA: "VA", WASHINGTON: "WA", "WEST VIRGINIA": "WV",
    WISCONSIN: "WI", WYOMING: "WY", "DISTRICT OF COLUMBIA": "DC",
    // Canadian provinces
    ALBERTA: "AB", "BRITISH COLUMBIA": "BC", MANITOBA: "MB",
    "NEW BRUNSWICK": "NB", "NEWFOUNDLAND AND LABRADOR": "NL",
    "NOVA SCOTIA": "NS", ONTARIO: "ON", "PRINCE EDWARD ISLAND": "PE",
    QUEBEC: "QC", SASKATCHEWAN: "SK",
  };

  return nameToCode[trimmed] || trimmed.slice(0, 2);
}
