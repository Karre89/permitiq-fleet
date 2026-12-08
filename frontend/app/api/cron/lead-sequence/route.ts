import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendEmail, emailEnabled } from "@/lib/email";
import {
  firstQuarterWarningEmail,
  doneForYouOfferEmail,
} from "@/lib/email-templates";

/**
 * Daily cron job: advance the checklist lead-magnet email sequence.
 *
 * - Email 2 (first IFTA quarter warning): leads whose delivery email
 *   was sent, created 3+ days ago, Email 2 not yet sent.
 * - Email 3 (done-for-you offer): leads whose Email 2 was sent,
 *   created 7+ days ago, Email 3 not yet sent.
 *
 * A step is only stamped sent after Resend accepts the message. If
 * RESEND_API_KEY is not configured, nothing is sent or stamped — the
 * counts come back as pending so activation is verifiable.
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
  const threeDaysAgo = new Date(
    now.getTime() - 3 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const sevenDaysAgo = new Date(
    now.getTime() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const result = {
    success: true,
    emailEnabled: emailEnabled(),
    email2Sent: 0,
    email3Sent: 0,
    email2Pending: 0,
    email3Pending: 0,
    timestamp: now.toISOString(),
  };

  // --- Email 2 ---
  const { data: due2 } = await supabase
    .from("leads")
    .select("id, email")
    .not("email1_sent_at", "is", null)
    .is("email2_sent_at", null)
    .lte("created_at", threeDaysAgo)
    .order("created_at", { ascending: true })
    .limit(200);

  for (const lead of due2 ?? []) {
    if (!emailEnabled()) {
      result.email2Pending++;
      continue;
    }
    const template = firstQuarterWarningEmail();
    const send = await sendEmail({
      kind: "marketing",
      to: lead.email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
    if (send.sent) {
      await supabase
        .from("leads")
        .update({
          email2_sent_at: now.toISOString(),
          sequence_step: 2,
          updated_at: now.toISOString(),
        })
        .eq("id", lead.id);
      result.email2Sent++;
    }
  }

  // --- Email 3 ---
  const { data: due3 } = await supabase
    .from("leads")
    .select("id, email")
    .not("email2_sent_at", "is", null)
    .is("email3_sent_at", null)
    .lte("created_at", sevenDaysAgo)
    .order("created_at", { ascending: true })
    .limit(200);

  for (const lead of due3 ?? []) {
    if (!emailEnabled()) {
      result.email3Pending++;
      continue;
    }
    const template = doneForYouOfferEmail();
    const send = await sendEmail({
      kind: "marketing",
      to: lead.email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
    if (send.sent) {
      await supabase
        .from("leads")
        .update({
          email3_sent_at: now.toISOString(),
          sequence_step: 3,
          updated_at: now.toISOString(),
        })
        .eq("id", lead.id);
      result.email3Sent++;
    }
  }

  return NextResponse.json(result);
}
