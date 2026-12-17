import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { generateStandardDeadlines, getNextRecurrence } from "@/lib/compliance-deadlines";

/**
 * GET — Fetch all deadlines for the authenticated user's company.
 * Auto-seeds standard deadlines if none exist yet.
 */
export async function GET(req: NextRequest) {
  const { supabase, user, error } = await getAuthenticatedUser(req);
  if (error) return error;

  // Check if company has any deadlines
  const { data: existing, count } = await supabase
    .from("compliance_deadlines")
    .select("id", { count: "exact", head: true })
    .eq("company_id", user.company_id);

  // Auto-seed standard deadlines on first visit
  if (count === 0) {
    const standardDeadlines = generateStandardDeadlines(user.company_id, {
      usdot: await companyUsdot(supabase, user.company_id),
    });
    const { error: seedError } = await supabase
      .from("compliance_deadlines")
      .insert(standardDeadlines);

    if (seedError) {
      console.error("Failed to seed deadlines:", seedError);
    }
  }

  // Fetch all deadlines
  const { data: deadlines, error: fetchError } = await supabase
    .from("compliance_deadlines")
    .select("*")
    .eq("company_id", user.company_id)
    .order("due_date", { ascending: true });

  if (fetchError) {
    return NextResponse.json({ error: "Failed to fetch deadlines" }, { status: 500 });
  }

  return NextResponse.json({ deadlines: deadlines || [] });
}

/**
 * POST — Create a new deadline or perform actions
 *
 * Body: { action: "create", ... } — create custom deadline
 *    or { action: "complete", id: "..." } — mark deadline complete + auto-create next recurrence
 *    or { action: "dismiss", id: "..." } — dismiss a deadline
 *    or { action: "seed" } — force re-seed standard deadlines
 */
export async function POST(req: NextRequest) {
  const { supabase, user, error } = await getAuthenticatedUser(req);
  if (error) return error;

  const body = await req.json();
  const { action } = body;

  if (action === "create") {
    return handleCreate(supabase, user, body);
  }

  if (action === "complete") {
    return handleComplete(supabase, user, body.id);
  }

  if (action === "dismiss") {
    return handleDismiss(supabase, user, body.id);
  }

  if (action === "seed") {
    return handleSeed(supabase, user);
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

/**
 * DELETE — Remove a deadline
 */
export async function DELETE(req: NextRequest) {
  const { supabase, user, error } = await getAuthenticatedUser(req);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Deadline ID required" }, { status: 400 });
  }

  const { error: deleteError } = await supabase
    .from("compliance_deadlines")
    .delete()
    .eq("id", id)
    .eq("company_id", user.company_id);

  if (deleteError) {
    return NextResponse.json({ error: "Failed to delete deadline" }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}

// --- Handlers ---

async function handleCreate(
  supabase: any,
  user: AuthUser,
  body: {
    deadline_type: string;
    title: string;
    description?: string;
    due_date: string;
    recurrence?: string;
    truck_id?: string;
  },
) {
  if (!body.title || !body.due_date) {
    return NextResponse.json({ error: "Title and due date required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("compliance_deadlines")
    .insert({
      company_id: user.company_id,
      deadline_type: body.deadline_type || "custom",
      title: body.title,
      description: body.description || null,
      due_date: body.due_date,
      recurrence: body.recurrence || "one_time",
      status: "upcoming",
      truck_id: body.truck_id || null,
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to create deadline:", error);
    return NextResponse.json({ error: "Failed to create deadline" }, { status: 500 });
  }

  return NextResponse.json({ deadline: data });
}

async function handleComplete(
  supabase: any,
  user: AuthUser,
  id: string,
) {
  if (!id) {
    return NextResponse.json({ error: "Deadline ID required" }, { status: 400 });
  }

  // Get the deadline
  const { data: deadline } = await supabase
    .from("compliance_deadlines")
    .select("*")
    .eq("id", id)
    .eq("company_id", user.company_id)
    .single();

  if (!deadline) {
    return NextResponse.json({ error: "Deadline not found" }, { status: 404 });
  }

  // Mark as completed
  await supabase
    .from("compliance_deadlines")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
    })
    .eq("id", id);

  // Auto-create next recurrence
  const nextDueDate = getNextRecurrence(deadline.deadline_type, deadline.due_date);
  if (nextDueDate) {
    await supabase.from("compliance_deadlines").insert({
      company_id: user.company_id,
      deadline_type: deadline.deadline_type,
      title: deadline.title,
      description: deadline.description,
      due_date: nextDueDate,
      recurrence: deadline.recurrence,
      status: "upcoming",
      truck_id: deadline.truck_id,
    });
  }

  return NextResponse.json({ completed: true, nextDueDate });
}

async function handleDismiss(
  supabase: any,
  user: AuthUser,
  id: string,
) {
  if (!id) {
    return NextResponse.json({ error: "Deadline ID required" }, { status: 400 });
  }

  await supabase
    .from("compliance_deadlines")
    .update({ status: "dismissed" })
    .eq("id", id)
    .eq("company_id", user.company_id);

  return NextResponse.json({ dismissed: true });
}

async function handleSeed(
  supabase: any,
  user: AuthUser,
) {
  const standardDeadlines = generateStandardDeadlines(user.company_id, {
    usdot: await companyUsdot(supabase, user.company_id),
  });

  // Only insert types that don't already exist
  const { data: existing } = await supabase
    .from("compliance_deadlines")
    .select("deadline_type")
    .eq("company_id", user.company_id)
    .in("status", ["upcoming", "due_soon"]);

  const existingTypes = new Set((existing || []).map((d: { deadline_type: string }) => d.deadline_type));
  const toInsert = standardDeadlines.filter(d => !existingTypes.has(d.deadline_type));

  if (toInsert.length > 0) {
    await supabase.from("compliance_deadlines").insert(toInsert);
  }

  return NextResponse.json({ seeded: toInsert.length });
}

/** USDOT number for the company, used to date the MCS-150 deadline. */
async function companyUsdot(supabase: any, companyId: string): Promise<string | null> {
  const { data } = await supabase
    .from("companies")
    .select("usdot_number")
    .eq("id", companyId)
    .maybeSingle();
  return data?.usdot_number ?? null;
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
