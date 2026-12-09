/**
 * Staff gate for internal routes (/api/staff/*).
 *
 * Staff are listed in public.staff_members (migration 014), read here with
 * the service role. Non-staff and signed-out callers get 404 so the routes
 * do not reveal that they exist. Cross-company reads and writes happen only
 * in these routes; customer RLS is unchanged.
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function serviceClient(): SupabaseClient {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

export type StaffContext = { db: SupabaseClient; staff: { id: string; email: string } };

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

export async function requireStaff(
  req: NextRequest,
): Promise<{ ctx: StaffContext; error: null } | { ctx: null; error: NextResponse }> {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return { ctx: null, error: notFound() };

  const db = serviceClient();
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return { ctx: null, error: notFound() };

  const { data: row } = await db
    .from("staff_members")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!row) return { ctx: null, error: notFound() };

  return { ctx: { db, staff: { id: user.id, email: user.email ?? "" } }, error: null };
}

/** Email addresses of all staff members (for the daily digest). */
export async function staffEmails(db: SupabaseClient): Promise<string[]> {
  const { data } = await db.from("staff_members").select("user_id");
  const emails: string[] = [];
  for (const row of data ?? []) {
    const { data: u } = await db.auth.admin.getUserById(row.user_id);
    if (u?.user?.email) emails.push(u.user.email);
  }
  return emails;
}
