import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/staff";
import { emailEnabled, emailMode } from "@/lib/email";

export const dynamic = "force-dynamic";

const STATUSES = ["draft", "sent", "rejected", "failed"] as const;

/** GET /api/staff/outbox?status=draft — outbox rows with company names. */
export async function GET(req: NextRequest) {
  const { ctx, error } = await requireStaff(req);
  if (error) return error;
  const { db } = ctx;

  const requested = req.nextUrl.searchParams.get("status") ?? "draft";
  const status = (STATUSES as readonly string[]).includes(requested) ? requested : "draft";

  const { data: rows, error: qErr } = await db
    .from("outbound_emails")
    .select("*")
    .eq("status", status)
    .order(status === "draft" ? "created_at" : "reviewed_at", { ascending: status === "draft" })
    .limit(200);
  if (qErr) return NextResponse.json({ error: qErr.message }, { status: 500 });

  const companyIds = Array.from(new Set((rows ?? []).map((r) => r.company_id).filter(Boolean)));
  const names: Record<string, { name: string; usdot_number: string | null }> = {};
  if (companyIds.length > 0) {
    const { data: cos } = await db
      .from("companies")
      .select("id, name, usdot_number")
      .in("id", companyIds);
    for (const c of cos ?? []) names[c.id] = { name: c.name, usdot_number: c.usdot_number };
  }

  const counts: Record<string, number> = {};
  for (const s of STATUSES) {
    const { count } = await db
      .from("outbound_emails")
      .select("id", { count: "exact", head: true })
      .eq("status", s);
    counts[s] = count ?? 0;
  }

  return NextResponse.json({
    status,
    counts,
    emailEnabled: emailEnabled(),
    emailMode: emailMode(),
    rows: (rows ?? []).map((r) => ({ ...r, company: r.company_id ? names[r.company_id] ?? null : null })),
  });
}
