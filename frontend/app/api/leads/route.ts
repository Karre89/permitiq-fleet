import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { sendEmail } from "@/lib/email";
import { checklistDeliveryEmail } from "@/lib/email-templates";
import { generateChecklistPDF } from "@/lib/checklist-pdf";

/**
 * Lead capture for the First-90-Days Checklist lead magnet.
 *
 * Stores the lead in the `leads` table (migration 009), then sends the
 * delivery email (Email 1 of the sequence) with the checklist PDF
 * attached. If RESEND_API_KEY is not configured yet, the lead is still
 * stored and the send is logged as pending — the sequence cron only
 * advances a lead once its delivery email has actually been sent, and
 * this route can be re-hit (or the lead re-processed) after activation.
 */

const bodySchema = z.object({
  email: z.string().email(),
  source: z.string().max(100).optional(),
});

function serviceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "A valid email address is required" },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const source = parsed.data.source ?? "unknown";
  const supabase = serviceClient();

  // 1. Store the lead (idempotent on email).
  const { data: existing } = await supabase
    .from("leads")
    .select("id, email1_sent_at")
    .eq("email", email)
    .maybeSingle();

  let leadId = existing?.id as string | undefined;
  const deliveryAlreadySent = Boolean(existing?.email1_sent_at);

  if (!existing) {
    const { data: inserted, error: insertError } = await supabase
      .from("leads")
      .insert({ email, source, checklist_requested: true })
      .select("id")
      .single();
    if (insertError) {
      console.error("[leads] Insert failed:", insertError);
      return NextResponse.json(
        { error: "Could not save your email — please try again" },
        { status: 500 },
      );
    }
    leadId = inserted.id;
  }

  // 2. Send the delivery email with the checklist attached (once).
  let emailSent = deliveryAlreadySent;
  let emailPending = false;

  if (!deliveryAlreadySent) {
    const template = checklistDeliveryEmail();
    const pdf = generateChecklistPDF();
    const result = await sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
      attachments: [
        {
          filename: "New-Carrier-First-90-Days-Checklist.pdf",
          content: pdf,
        },
      ],
    });

    if (result.sent) {
      emailSent = true;
      await supabase
        .from("leads")
        .update({
          email1_sent_at: new Date().toISOString(),
          sequence_step: 1,
          updated_at: new Date().toISOString(),
        })
        .eq("id", leadId!);
    } else {
      // No API key yet (or provider error): lead is stored, send pending.
      emailPending = true;
      console.log(
        `[leads] Delivery email pending for ${email} (reason: ${result.reason})`,
      );
    }
  }

  return NextResponse.json({
    success: true,
    emailSent,
    emailPending,
  });
}
