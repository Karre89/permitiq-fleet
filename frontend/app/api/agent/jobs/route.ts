import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { AgentFlag, FilingJob } from "@/lib/supabase";

/**
 * POST — Human actions on a filing job (dashboard agent board).
 *
 * Body: { action: "approve", jobId }
 *    or { action: "submit", jobId, confirmationRef? }
 *    or { action: "confirm", jobId, confirmationRef }
 *    or { action: "resolve_flag", jobId, flagIndex }
 *
 * v1 boundaries: the customer approves every filing (founder decision
 * D1). This "approve" action, scoped to the caller's own company, is
 * the only code path that sets a job to "approved"; the agent and staff
 * never do. Submission itself happens in the government portal by a
 * person, who then records it here. Saving a confirmation reference moves the job to
 * "confirmed" — that is the v1 confirm step.
 *
 * All reads/writes are scoped to the caller's company, following the
 * same auth pattern as /api/deadlines and /api/integrations/samsara.
 */
export async function POST(req: NextRequest) {
  const { supabase, user, error } = await getAuthenticatedUser(req);
  if (error) return error;

  const body = await req.json().catch(() => ({}));
  const { action, jobId } = body as { action?: string; jobId?: string };

  if (!jobId) {
    return NextResponse.json({ error: "Job ID required" }, { status: 400 });
  }

  const { data: job } = await supabase
    .from("filing_jobs")
    .select("*")
    .eq("id", jobId)
    .eq("company_id", user.company_id)
    .single();

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  switch (action) {
    case "approve":
      return handleApprove(supabase, user, job as FilingJob);
    case "submit":
      return handleSubmit(supabase, user, job as FilingJob, body.confirmationRef);
    case "confirm":
      return handleConfirm(supabase, user, job as FilingJob, body.confirmationRef);
    case "resolve_flag":
      return handleResolveFlag(supabase, user, job as FilingJob, body.flagIndex);
    default:
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
}

// --- Handlers ---

async function logEvent(
  supabase: any,
  user: AuthUser,
  jobId: string,
  eventType: string,
  message: string,
) {
  await supabase.from("agent_events").insert({
    company_id: user.company_id,
    job_id: jobId,
    event_type: eventType,
    message,
  });
}

async function handleApprove(supabase: any, user: AuthUser, job: FilingJob) {
  if (job.status !== "awaiting_approval") {
    return NextResponse.json(
      { error: `Job is ${job.status} — only awaiting_approval jobs can be approved` },
      { status: 400 },
    );
  }
  const { error } = await supabase
    .from("filing_jobs")
    .update({ status: "approved" })
    .eq("id", job.id)
    .eq("company_id", user.company_id);
  if (error) return NextResponse.json({ error: "Failed to approve" }, { status: 500 });

  await logEvent(supabase, user, job.id, "approved", "Approved by the customer in the dashboard.");
  return NextResponse.json({ status: "approved" });
}

async function handleSubmit(
  supabase: any,
  user: AuthUser,
  job: FilingJob,
  confirmationRef?: string,
) {
  if (job.status !== "approved") {
    return NextResponse.json(
      { error: `Job is ${job.status} — only approved jobs can be marked submitted` },
      { status: 400 },
    );
  }
  const ref = typeof confirmationRef === "string" ? confirmationRef.trim() : "";
  const now = new Date().toISOString();

  if (ref) {
    const { error } = await supabase
      .from("filing_jobs")
      .update({ status: "confirmed", confirmation_ref: ref, submitted_at: now, confirmed_at: now })
      .eq("id", job.id)
      .eq("company_id", user.company_id);
    if (error) return NextResponse.json({ error: "Failed to record submission" }, { status: 500 });

    await logEvent(supabase, user, job.id, "submitted", "Marked submitted in the portal by a reviewer.");
    await logEvent(supabase, user, job.id, "confirmed", `Confirmation recorded: ${ref}.`);
    return NextResponse.json({ status: "confirmed" });
  }

  const { error } = await supabase
    .from("filing_jobs")
    .update({ status: "submitted", submitted_at: now })
    .eq("id", job.id)
    .eq("company_id", user.company_id);
  if (error) return NextResponse.json({ error: "Failed to record submission" }, { status: 500 });

  await logEvent(
    supabase,
    user,
    job.id,
    "submitted",
    "Marked submitted in the portal by a reviewer (no confirmation reference yet).",
  );
  return NextResponse.json({ status: "submitted" });
}

async function handleConfirm(
  supabase: any,
  user: AuthUser,
  job: FilingJob,
  confirmationRef?: string,
) {
  if (job.status !== "submitted") {
    return NextResponse.json(
      { error: `Job is ${job.status} — only submitted jobs can be confirmed` },
      { status: 400 },
    );
  }
  const ref = typeof confirmationRef === "string" ? confirmationRef.trim() : "";
  if (!ref) {
    return NextResponse.json({ error: "Confirmation reference required" }, { status: 400 });
  }
  const { error } = await supabase
    .from("filing_jobs")
    .update({ status: "confirmed", confirmation_ref: ref, confirmed_at: new Date().toISOString() })
    .eq("id", job.id)
    .eq("company_id", user.company_id);
  if (error) return NextResponse.json({ error: "Failed to confirm" }, { status: 500 });

  await logEvent(supabase, user, job.id, "confirmed", `Confirmation recorded: ${ref}.`);
  return NextResponse.json({ status: "confirmed" });
}

async function handleResolveFlag(
  supabase: any,
  user: AuthUser,
  job: FilingJob,
  flagIndex?: number,
) {
  if (typeof flagIndex !== "number" || !job.flags?.[flagIndex]) {
    return NextResponse.json({ error: "Valid flag index required" }, { status: 400 });
  }
  const flags: AgentFlag[] = job.flags.map((f, i) =>
    i === flagIndex ? { ...f, resolved_at: new Date().toISOString() } : f,
  );
  const patch: Record<string, unknown> = { flags };
  // A flagged job whose flags are all resolved reads as a clean draft.
  if (job.status === "flagged" && flags.every((f) => f.resolved_at)) {
    patch.status = "drafted";
  }
  const { error } = await supabase
    .from("filing_jobs")
    .update(patch)
    .eq("id", job.id)
    .eq("company_id", user.company_id);
  if (error) return NextResponse.json({ error: "Failed to resolve flag" }, { status: 500 });

  await logEvent(
    supabase,
    user,
    job.id,
    "flag_resolved",
    `Flag resolved by a reviewer: ${job.flags[flagIndex].message}`,
  );
  return NextResponse.json({ status: patch.status ?? job.status, flags });
}

// --- Auth helper (same pattern as /api/deadlines) ---

interface AuthUser {
  id: string;
  company_id: string;
}

async function getAuthenticatedUser(req: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  const authHeader = req.headers.get("Authorization");
  const token = authHeader?.replace("Bearer ", "");

  if (!token) {
    const cookieHeader = req.headers.get("cookie") || "";
    const supabaseWithCookies = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { cookie: cookieHeader } } },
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
