import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/**
 * Daily cron job: Check compliance deadlines and create alerts
 * at 30, 14, 7, and 1 day(s) before due date.
 *
 * Also auto-marks overdue deadlines and updates statuses.
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("Authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );

  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];

  try {
    // 1. Fetch all active deadlines (upcoming or due_soon)
    const { data: deadlines } = await supabase
      .from("compliance_deadlines")
      .select("*")
      .in("status", ["upcoming", "due_soon"])
      .order("due_date", { ascending: true });

    if (!deadlines || deadlines.length === 0) {
      return NextResponse.json({
        success: true,
        alertsCreated: 0,
        overdueMarked: 0,
        statusUpdated: 0,
        timestamp: now.toISOString(),
      });
    }

    let alertsCreated = 0;
    let overdueMarked = 0;
    let statusUpdated = 0;

    for (const deadline of deadlines) {
      const dueDate = new Date(deadline.due_date);
      dueDate.setHours(0, 0, 0, 0);
      const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      // Mark overdue
      if (daysUntil < 0 && deadline.status !== "overdue") {
        await supabase
          .from("compliance_deadlines")
          .update({ status: "overdue" })
          .eq("id", deadline.id);
        overdueMarked++;

        // Create overdue alert
        await supabase.from("alerts").insert({
          company_id: deadline.company_id,
          alert_type: "deadline_overdue",
          priority: "high",
          message: `OVERDUE: ${deadline.title} was due ${deadline.due_date}. File immediately to avoid penalties.`,
          is_read: false,
        });
        alertsCreated++;
        continue;
      }

      // Update status to due_soon if within 14 days
      if (daysUntil <= 14 && daysUntil >= 0 && deadline.status === "upcoming") {
        await supabase
          .from("compliance_deadlines")
          .update({ status: "due_soon" })
          .eq("id", deadline.id);
        statusUpdated++;
      }

      // Send notification at 30, 14, 7, 1 day thresholds
      const thresholds: Array<{ days: number; field: string; priority: string }> = [
        { days: 30, field: "notified_30d", priority: "low" },
        { days: 14, field: "notified_14d", priority: "medium" },
        { days: 7, field: "notified_7d", priority: "high" },
        { days: 1, field: "notified_1d", priority: "high" },
      ];

      for (const threshold of thresholds) {
        const fieldKey = threshold.field as keyof typeof deadline;
        if (daysUntil <= threshold.days && daysUntil >= 0 && !deadline[fieldKey]) {
          // Create alert
          const dayText = daysUntil === 0
            ? "TODAY"
            : daysUntil === 1
              ? "tomorrow"
              : `in ${daysUntil} days`;

          await supabase.from("alerts").insert({
            company_id: deadline.company_id,
            alert_type: "deadline_reminder",
            priority: threshold.priority,
            message: `${deadline.title} is due ${dayText} (${deadline.due_date}). Don't miss this filing deadline.`,
            is_read: false,
          });
          alertsCreated++;

          // Mark as notified
          await supabase
            .from("compliance_deadlines")
            .update({ [threshold.field]: true })
            .eq("id", deadline.id);

          // Only send the most urgent threshold per deadline per run
          break;
        }
      }
    }

    return NextResponse.json({
      success: true,
      deadlinesChecked: deadlines.length,
      alertsCreated,
      overdueMarked,
      statusUpdated,
      timestamp: now.toISOString(),
    });
  } catch (error: unknown) {
    console.error("Cron check-deadlines error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
