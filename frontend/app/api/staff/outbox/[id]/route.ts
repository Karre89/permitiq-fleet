import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/staff";
import { emailEnabled, sendApprovedEmail } from "@/lib/email";
import { applySentEffects, textToHtml, type OutboxRow } from "@/lib/outbox";

export const dynamic = "force-dynamic";

/**
 * POST /api/staff/outbox/:id
 *   { action: "save",   subject?, text? }   edit a draft
 *   { action: "send",   subject?, text? }   (optionally edit, then) send
 *   { action: "reject", note? }             do not send
 * Only drafts can be changed.
 */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { ctx, error } = await requireStaff(req);
  if (error) return error;
  const { db, staff } = ctx;

  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    subject?: string;
    text?: string;
    note?: string;
  };

  const { data: found } = await db.from("outbound_emails").select("*").eq("id", params.id).maybeSingle();
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });
  let row = found as OutboxRow;
  if (row.status !== "draft") {
    return NextResponse.json({ error: `This email is already ${row.status}.` }, { status: 409 });
  }

  const now = new Date();

  if (body.action === "reject") {
    await db
      .from("outbound_emails")
      .update({
        status: "rejected",
        reviewed_by: staff.id,
        reviewed_at: now.toISOString(),
        review_note: body.note?.trim() || null,
      })
      .eq("id", row.id)
      .eq("status", "draft");
    if (row.company_id) {
      await db.from("agent_events").insert({
        company_id: row.company_id,
        job_id: row.job_id,
        event_type: "email_rejected",
        message: `Email "${row.subject}" to ${row.to_email} was not sent (rejected in review${body.note?.trim() ? `: ${body.note.trim()}` : ""}).`,
      });
    }
    return NextResponse.json({ status: "rejected" });
  }

  if (body.action !== "save" && body.action !== "send") {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  // Apply edits, if any.
  const subject = body.subject?.trim();
  const text = body.text?.replace(/\r\n/g, "\n");
  const subjectChanged = Boolean(subject) && subject !== row.subject;
  const textChanged = typeof text === "string" && text.trim() !== "" && text !== row.text_body;
  if (subjectChanged || textChanged) {
    const patch: Record<string, unknown> = { edited: true };
    if (subjectChanged) patch.subject = subject;
    if (textChanged) {
      patch.text_body = text;
      patch.html = textToHtml(text!);
    }
    const { data: updated, error: upErr } = await db
      .from("outbound_emails")
      .update(patch)
      .eq("id", row.id)
      .eq("status", "draft")
      .select("*")
      .single();
    if (upErr || !updated) return NextResponse.json({ error: "Could not save changes" }, { status: 500 });
    row = updated as OutboxRow;
  }

  if (body.action === "save") return NextResponse.json({ status: "draft", row });

  if (!emailEnabled()) {
    return NextResponse.json(
      { error: "Email is not configured yet (RESEND_API_KEY is missing in Vercel). The draft was kept." },
      { status: 503 },
    );
  }

  // Claim the draft before sending so a double click cannot send twice.
  const { data: claimed } = await db
    .from("outbound_emails")
    .update({ status: "sent", reviewed_by: staff.id, reviewed_at: now.toISOString() })
    .eq("id", row.id)
    .eq("status", "draft")
    .select("id");
  if (!claimed || claimed.length === 0) {
    return NextResponse.json({ error: "This email was already handled." }, { status: 409 });
  }

  const result = await sendApprovedEmail({
    to: row.to_email,
    subject: row.subject,
    html: row.html,
    text: row.text_body,
    replyTo: process.env.EMAIL_REPLY_TO || undefined,
  });

  if (!result.sent) {
    await db
      .from("outbound_emails")
      .update({ status: "failed", error: result.reason ?? "unknown" })
      .eq("id", row.id);
    return NextResponse.json(
      { error: `Sending failed (${result.reason ?? "unknown"}). Marked as failed; check Resend logs.` },
      { status: 502 },
    );
  }

  await db
    .from("outbound_emails")
    .update({ sent_at: now.toISOString(), provider_id: result.id ?? null })
    .eq("id", row.id);
  await applySentEffects(db, row, now, staff.email);

  return NextResponse.json({ status: "sent" });
}
