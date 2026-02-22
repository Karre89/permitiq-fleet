import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const EIA_API_KEY = process.env.EIA_API_KEY;
const EIA_BASE_URL = "https://api.eia.gov/v2/petroleum/pri/gnd/data/";

// PADD region to state mapping for EIA diesel prices
// EIA reports by PADD region, not individual states
const STATE_TO_PADD: Record<string, string> = {
  // PADD 1A - New England
  CT: "1A", MA: "1A", ME: "1A", NH: "1A", RI: "1A", VT: "1A",
  // PADD 1B - Central Atlantic
  DE: "1B", DC: "1B", MD: "1B", NJ: "1B", NY: "1B", PA: "1B",
  // PADD 1C - Lower Atlantic
  FL: "1C", GA: "1C", NC: "1C", SC: "1C", VA: "1C", WV: "1C",
  // PADD 2 - Midwest
  IL: "2", IN: "2", IA: "2", KS: "2", KY: "2", MI: "2", MN: "2",
  MO: "2", NE: "2", ND: "2", OH: "2", OK: "2", SD: "2", TN: "2", WI: "2",
  // PADD 3 - Gulf Coast
  AL: "3", AR: "3", LA: "3", MS: "3", NM: "3", TX: "3",
  // PADD 4 - Rocky Mountain
  CO: "4", ID: "4", MT: "4", UT: "4", WY: "4",
  // PADD 5 - West Coast
  AK: "5", AZ: "5", CA: "5", HI: "5", NV: "5", OR: "5", WA: "5",
};

export async function GET(req: NextRequest) {
  // Auth check
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = authHeader.replace("Bearer ", "");
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!EIA_API_KEY) {
    return NextResponse.json(
      { error: "EIA API key not configured" },
      { status: 503 }
    );
  }

  try {
    // Fetch latest weekly diesel prices (national + by PADD region)
    const params = new URLSearchParams({
      api_key: EIA_API_KEY,
      frequency: "weekly",
      "data[0]": "value",
      "facets[product][]": "EPD2D", // No. 2 Diesel (on-highway)
      "sort[0][column]": "period",
      "sort[0][direction]": "desc",
      length: "20", // Get enough for all regions + national
    });

    const response = await fetch(`${EIA_BASE_URL}?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`EIA API returned ${response.status}`);
    }

    const data = await response.json();
    const records = data?.response?.data || [];

    // Parse EIA response into state-level prices
    // EIA uses duoarea codes like "R1X" for PADD regions and "SXX" for states
    const prices: Record<string, { price: number; period: string; region: string }> = {};
    let nationalPrice: { price: number; period: string } | null = null;

    for (const record of records) {
      const area = record.duoarea;
      const price = parseFloat(record.value);
      const period = record.period;

      if (isNaN(price)) continue;

      // National average
      if (area === "NUS") {
        if (!nationalPrice) {
          nationalPrice = { price, period };
        }
        continue;
      }

      // Map PADD region codes to states
      // R10 = PADD 1, R1X = PADD 1A, R1Y = PADD 1B, R1Z = PADD 1C
      // R20 = PADD 2, R30 = PADD 3, R40 = PADD 4, R50 = PADD 5
      const paddMap: Record<string, string> = {
        R1X: "1A", R1Y: "1B", R1Z: "1C",
        R20: "2", R30: "3", R40: "4", R50: "5",
      };

      const padd = paddMap[area];
      if (!padd) continue;

      // Assign this PADD price to all states in the region
      for (const [state, statePadd] of Object.entries(STATE_TO_PADD)) {
        if (statePadd === padd && !prices[state]) {
          prices[state] = { price, period, region: `PADD ${padd}` };
        }
      }
    }

    return NextResponse.json({
      national_average: nationalPrice,
      state_prices: prices,
      source: "U.S. Energy Information Administration (EIA)",
      product: "No. 2 Diesel (on-highway)",
      updated: nationalPrice?.period || new Date().toISOString().split("T")[0],
    });
  } catch (error: any) {
    console.error("EIA fuel price error:", error);
    return NextResponse.json(
      { error: "Failed to fetch fuel prices. Please try again." },
      { status: 500 }
    );
  }
}
