import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { runAgent } from "@/lib/agent/runner";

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
    return NextResponse.json(summary, { status: summary.success ? 200 : 500 });
  } catch (error: unknown) {
    console.error("Cron agent-run error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
