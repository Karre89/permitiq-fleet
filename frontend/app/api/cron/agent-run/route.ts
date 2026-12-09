import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { runAgent } from "@/lib/agent/runner";
import { sendOwnerDigest } from "@/lib/agent/digest";

/**
 * Daily cron job: run the compliance agent.
 *
 * Generates filing jobs from compliance_deadlines, advances open
 * jobs (data gathering, drafting, anomaly flags, data-request
 * emails), and promotes finished drafts to awaiting_approval.
 *
 * Safe before migration 010: if filing_jobs does not exist yet, the
 * run reports the setup error instead of throwing.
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

  try {
    const summary = await runAgent(supabase, new Date());
    // The digest must never fail the run.
    const digest = await sendOwnerDigest(supabase, summary).catch((err) => {
      console.error("[agent] owner digest failed:", err);
      return { sent: false, reason: "error" };
    });
    return NextResponse.json({ ...summary, digest }, { status: summary.success ? 200 : 500 });
  } catch (error: unknown) {
    console.error("Cron agent-run error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
