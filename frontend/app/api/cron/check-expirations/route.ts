import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: NextRequest) {
  // Verify cron secret (Vercel sends this automatically for cron jobs)
  const authHeader = req.headers.get("Authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );

  const now = new Date();
  const thirtyDaysFromNow = new Date(
    now.getTime() + 30 * 24 * 60 * 60 * 1000,
  );
  const todayStr = now.toISOString().split("T")[0];
  const thirtyDayStr = thirtyDaysFromNow.toISOString().split("T")[0];

  try {
    // 1. Query filings expiring within 30 days
    const { data: expiringFilings } = await supabase
      .from("filings")
      .select("id, filing_type, expiration_date, company_id, status")
      .lte("expiration_date", thirtyDayStr)
      .gte("expiration_date", todayStr)
      .in("status", ["pending", "filed", "expiring_soon"]);

    // 2. Query documents expiring within 30 days
    const { data: expiringDocs } = await supabase
      .from("documents")
      .select("id, file_name, file_type, expiration_date, company_id")
      .lte("expiration_date", thirtyDayStr)
      .gte("expiration_date", todayStr)
      .not("expiration_date", "is", null);

    // 3. Check existing alerts created today (idempotency)
    const { data: existingAlerts } = await supabase
      .from("alerts")
      .select("filing_id, message")
      .gte("created_at", `${todayStr}T00:00:00.000Z`);

    const alertedFilingIds = new Set(
      existingAlerts?.map((a) => a.filing_id).filter(Boolean),
    );
    const alertedMessages = new Set(
      existingAlerts?.map((a) => a.message),
    );

    // 4. Build new alerts
    const newAlerts: Array<{
      company_id: string;
      filing_id?: string;
      alert_type: string;
      priority: string;
      message: string;
      is_read: boolean;
    }> = [];

    for (const filing of expiringFilings || []) {
      if (alertedFilingIds.has(filing.id)) continue;

      const daysUntil = Math.ceil(
        (new Date(filing.expiration_date).getTime() - now.getTime()) /
          (1000 * 60 * 60 * 24),
      );
      const priority =
        daysUntil <= 7 ? "high" : daysUntil <= 14 ? "medium" : "low";

      newAlerts.push({
        company_id: filing.company_id,
        filing_id: filing.id,
        alert_type: "expiration_warning",
        priority,
        message: `${filing.filing_type.toUpperCase()} filing expires in ${daysUntil} day${daysUntil !== 1 ? "s" : ""} (${filing.expiration_date})`,
        is_read: false,
      });
    }

    for (const doc of expiringDocs || []) {
      const daysUntil = Math.ceil(
        (new Date(doc.expiration_date!).getTime() - now.getTime()) /
          (1000 * 60 * 60 * 24),
      );
      const msg = `${doc.file_type} document "${doc.file_name}" expires in ${daysUntil} day${daysUntil !== 1 ? "s" : ""}`;
      if (alertedMessages.has(msg)) continue;

      const priority =
        daysUntil <= 7 ? "high" : daysUntil <= 14 ? "medium" : "low";

      newAlerts.push({
        company_id: doc.company_id,
        alert_type: "expiration_warning",
        priority,
        message: msg,
        is_read: false,
      });
    }

    // 5. Batch insert alerts
    if (newAlerts.length > 0) {
      const { error: insertError } = await supabase
        .from("alerts")
        .insert(newAlerts);
      if (insertError) {
        console.error("Failed to insert alerts:", insertError);
        return NextResponse.json(
          { error: "Failed to create alerts" },
          { status: 500 },
        );
      }
    }

    // 6. Update filing statuses to expiring_soon where applicable
    const expiringIds = (expiringFilings || [])
      .filter((f) => f.status !== "expiring_soon")
      .map((f) => f.id);

    if (expiringIds.length > 0) {
      await supabase
        .from("filings")
        .update({ status: "expiring_soon" })
        .in("id", expiringIds);
    }

    return NextResponse.json({
      success: true,
      alertsCreated: newAlerts.length,
      expiringFilings: expiringFilings?.length || 0,
      expiringDocuments: expiringDocs?.length || 0,
      statusesUpdated: expiringIds.length,
      timestamp: now.toISOString(),
    });
  } catch (error: any) {
    console.error("Cron check-expirations error:", error);
    return NextResponse.json(
      { error: "Cron job failed" },
      { status: 500 },
    );
  }
}
