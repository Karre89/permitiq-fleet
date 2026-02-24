import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { validateSamsaraToken, listSamsaraVehicles, fetchSamsaraIfta } from "@/lib/samsara";

/**
 * GET — Check current Samsara connection status
 */
export async function GET(req: NextRequest) {
  const { supabase, user, error } = await getAuthenticatedUser(req);
  if (error) return error;

  const { data: integration } = await supabase
    .from("integrations")
    .select("id, provider, is_active, last_synced_at, metadata, created_at")
    .eq("company_id", user.company_id)
    .eq("provider", "samsara")
    .single();

  if (!integration) {
    return NextResponse.json({ connected: false });
  }

  return NextResponse.json({
    connected: integration.is_active,
    lastSynced: integration.last_synced_at,
    metadata: integration.metadata,
    connectedAt: integration.created_at,
  });
}

/**
 * POST — Connect Samsara (save API token) or sync IFTA data
 *
 * Body: { action: "connect", apiToken: "..." }
 *    or { action: "sync-ifta", quarter: 1, year: 2026 }
 *    or { action: "disconnect" }
 */
export async function POST(req: NextRequest) {
  const { supabase, user, error } = await getAuthenticatedUser(req);
  if (error) return error;

  const body = await req.json();
  const { action } = body;

  if (action === "connect") {
    return handleConnect(supabase, user, body.apiToken);
  }

  if (action === "sync-ifta") {
    return handleSyncIfta(supabase, user, body.quarter, body.year);
  }

  if (action === "disconnect") {
    return handleDisconnect(supabase, user);
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

// --- Handlers ---

async function handleConnect(
  supabase: any, // Supabase client instance
  user: AuthUser,
  apiToken: string,
) {
  if (!apiToken || typeof apiToken !== "string" || apiToken.length < 10) {
    return NextResponse.json({ error: "Valid API token required" }, { status: 400 });
  }

  // Validate the token against Samsara
  const validation = await validateSamsaraToken(apiToken);
  if (!validation.valid) {
    return NextResponse.json(
      { error: validation.error || "Invalid Samsara API token" },
      { status: 400 },
    );
  }

  // Get vehicle list for metadata
  let vehicles: Awaited<ReturnType<typeof listSamsaraVehicles>> = [];
  try {
    vehicles = await listSamsaraVehicles(apiToken);
  } catch {
    // Non-critical — proceed without vehicle list
  }

  // Upsert integration
  const { error: dbError } = await supabase
    .from("integrations")
    .upsert(
      {
        company_id: user.company_id,
        provider: "samsara",
        api_token: apiToken,
        is_active: true,
        metadata: {
          vehicleCount: vehicles.length,
          vehicles: vehicles.slice(0, 50).map((v) => ({
            id: v.id,
            name: v.name,
            vin: v.vin,
          })),
        },
        updated_at: new Date().toISOString(),
      },
      { onConflict: "company_id,provider" },
    );

  if (dbError) {
    console.error("Failed to save integration:", dbError);
    return NextResponse.json({ error: "Failed to save connection" }, { status: 500 });
  }

  return NextResponse.json({
    connected: true,
    vehicleCount: vehicles.length,
    vehicles: vehicles.slice(0, 10).map((v) => ({
      name: v.name,
      vin: v.vin,
    })),
  });
}

async function handleSyncIfta(
  supabase: any, // Supabase client instance
  user: AuthUser,
  quarter: number,
  year: number,
) {
  if (!quarter || !year || quarter < 1 || quarter > 4) {
    return NextResponse.json({ error: "Valid quarter and year required" }, { status: 400 });
  }

  // Get saved API token
  const { data: integration } = await supabase
    .from("integrations")
    .select("api_token")
    .eq("company_id", user.company_id)
    .eq("provider", "samsara")
    .eq("is_active", true)
    .single();

  if (!integration) {
    return NextResponse.json(
      { error: "Samsara not connected. Go to Settings > Integrations to connect." },
      { status: 400 },
    );
  }

  // Fetch IFTA data from Samsara
  let iftaData: Awaited<ReturnType<typeof fetchSamsaraIfta>>;
  try {
    iftaData = await fetchSamsaraIfta(integration.api_token, quarter, year);
  } catch (err: unknown) {
    console.error("Samsara IFTA sync error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch IFTA data from Samsara" },
      { status: 502 },
    );
  }

  if (iftaData.length === 0) {
    return NextResponse.json(
      { error: "No IFTA data found for this quarter. Vehicles may not have been active." },
      { status: 404 },
    );
  }

  // Aggregate all vehicles by jurisdiction
  const aggregated = new Map<string, { miles: number; fuel: number }>();
  for (const vehicle of iftaData) {
    for (const j of vehicle.jurisdictions) {
      const existing = aggregated.get(j.state) || { miles: 0, fuel: 0 };
      existing.miles += j.miles;
      aggregated.set(j.state, existing);
    }
  }

  // Upsert into ifta_mileage
  let upsertCount = 0;
  const entries = Array.from(aggregated.entries());
  for (const [jurisdiction, data] of entries) {
    // Check for existing row
    const { data: existing } = await supabase
      .from("ifta_mileage")
      .select("id, miles, fuel_gallons")
      .eq("company_id", user.company_id)
      .eq("quarter", quarter)
      .eq("year", year)
      .eq("jurisdiction", jurisdiction)
      .is("truck_id", null)
      .single();

    if (existing) {
      await supabase
        .from("ifta_mileage")
        .update({
          miles: data.miles,
          fuel_gallons: data.fuel,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id);
    } else {
      await supabase.from("ifta_mileage").insert({
        company_id: user.company_id,
        truck_id: null,
        quarter,
        year,
        jurisdiction,
        miles: data.miles,
        fuel_gallons: data.fuel,
      });
    }
    upsertCount++;
  }

  // Update last_synced_at
  await supabase
    .from("integrations")
    .update({
      last_synced_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("company_id", user.company_id)
    .eq("provider", "samsara");

  return NextResponse.json({
    synced: true,
    jurisdictions: upsertCount,
    vehicles: iftaData.length,
    data: Array.from(aggregated.entries()).map(([state, d]) => ({
      state,
      miles: Math.round(d.miles * 100) / 100,
    })),
  });
}

async function handleDisconnect(
  supabase: any, // Supabase client instance
  user: AuthUser,
) {
  await supabase
    .from("integrations")
    .delete()
    .eq("company_id", user.company_id)
    .eq("provider", "samsara");

  return NextResponse.json({ connected: false });
}

// --- Auth helper ---

interface AuthUser {
  id: string;
  company_id: string;
}

async function getAuthenticatedUser(req: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  // Get token from cookie or Authorization header
  const authHeader = req.headers.get("Authorization");
  const token = authHeader?.replace("Bearer ", "");

  if (!token) {
    // Try cookie-based auth
    const cookieHeader = req.headers.get("cookie") || "";
    const supabaseWithCookies = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { cookie: cookieHeader },
        },
      },
    );

    const { data: { user } } = await supabaseWithCookies.auth.getUser();
    if (!user) {
      return { supabase, user: null as unknown as AuthUser, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
    }

    const { data: profile } = await supabaseWithCookies
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { supabase: supabaseWithCookies, user: null as unknown as AuthUser, error: NextResponse.json({ error: "No company associated" }, { status: 400 }) };
    }

    return { supabase: supabaseWithCookies, user: { id: user.id, company_id: profile.company_id }, error: null };
  }

  const { data: { user } } = await supabase.auth.getUser(token);
  if (!user) {
    return { supabase, user: null as unknown as AuthUser, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("company_id")
    .eq("id", user.id)
    .single();

  if (!profile?.company_id) {
    return { supabase, user: null as unknown as AuthUser, error: NextResponse.json({ error: "No company associated" }, { status: 400 }) };
  }

  return { supabase, user: { id: user.id, company_id: profile.company_id }, error: null };
}
