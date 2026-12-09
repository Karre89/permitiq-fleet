import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/staff";

export const dynamic = "force-dynamic";

/** 200 for staff, 404 for everyone else. Used by /staff pages. */
export async function GET(req: NextRequest) {
  const { ctx, error } = await requireStaff(req);
  if (error) return error;
  return NextResponse.json({ staff: true, email: ctx.staff.email });
}
