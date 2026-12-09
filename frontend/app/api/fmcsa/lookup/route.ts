import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isWebKeyError } from "@/lib/fmcsa";

const FMCSA_API_KEY = process.env.FMCSA_API_KEY;
const FMCSA_BASE_URL = "https://mobile.fmcsa.dot.gov/qc/services/carriers";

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

  const dotNumber = req.nextUrl.searchParams.get("dot");
  if (!dotNumber || !/^\d{1,8}$/.test(dotNumber)) {
    return NextResponse.json(
      { error: "Valid USDOT number required (1-8 digits)" },
      { status: 400 }
    );
  }

  if (!FMCSA_API_KEY) {
    return NextResponse.json(
      { error: "FMCSA API key not configured" },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(
      `${FMCSA_BASE_URL}/${dotNumber}?webKey=${FMCSA_API_KEY}`,
      {
        headers: { Accept: "application/json" },
      }
    );

    if (!response.ok) {
      // FMCSA answers a bad or missing webKey with 404 + "Webkey not found".
      // Do not tell the customer their USDOT number is wrong in that case.
      const errBody = await response.json().catch(() => null);
      if (isWebKeyError(errBody) || response.status === 401 || response.status === 403) {
        console.error("[fmcsa/lookup] FMCSA rejected FMCSA_API_KEY:", errBody?.content ?? response.status);
        return NextResponse.json(
          { error: "FMCSA lookup is temporarily unavailable. Please try again later." },
          { status: 503 }
        );
      }
      if (response.status === 404) {
        return NextResponse.json(
          { error: "No carrier found with that USDOT number" },
          { status: 404 }
        );
      }
      throw new Error(`FMCSA API returned ${response.status}`);
    }

    const data = await response.json();
    const carrier = data?.content?.carrier;

    if (!carrier) {
      return NextResponse.json(
        { error: "No carrier found with that USDOT number" },
        { status: 404 }
      );
    }

    // Extract and normalize the fields we need
    const result = {
      dot_number: carrier.dotNumber || dotNumber,
      legal_name: carrier.legalName || "",
      dba_name: carrier.dbaName || "",
      phone: carrier.phyPhone || "",
      address: carrier.phyStreet || "",
      city: carrier.phyCity || "",
      state: carrier.phyState || "",
      zip_code: carrier.phyZipcode || "",
      mc_number: extractMcNumber(carrier.mcMxFfNumbers),
      carrier_operation: carrier.carrierOperation?.carrierOperationDesc || "",
      safety_rating: carrier.safetyRating || "Not Rated",
      safety_rating_date: carrier.safetyRatingDate || null,
      total_drivers: carrier.totalDrivers || 0,
      total_power_units: carrier.totalPowerUnits || 0,
      insurance_bipd_on_file: carrier.bipdInsuranceOnFile || "N",
      insurance_bond_on_file: carrier.bondInsuranceOnFile || "N",
      out_of_service: carrier.oosRatingDate ? true : false,
      oig_flag: carrier.oigFlag || "N",
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("FMCSA lookup error:", error);
    return NextResponse.json(
      { error: "Failed to look up carrier. Please try again." },
      { status: 500 }
    );
  }
}

function extractMcNumber(mcData: any): string {
  if (!mcData) return "";
  // mcMxFfNumbers can be a string or array of objects
  if (typeof mcData === "string") return mcData;
  if (Array.isArray(mcData)) {
    const mc = mcData.find((n: any) => n.prefix === "MC");
    return mc ? `${mc.prefix}-${mc.number}` : "";
  }
  return "";
}
