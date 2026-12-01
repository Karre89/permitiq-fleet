/**
 * Email sending via Resend.
 *
 * Everything degrades gracefully when RESEND_API_KEY is not set: sends
 * are skipped (and logged as pending) so lead capture keeps working
 * before the provider account exists. Once the key is added to the
 * environment, the same code paths send for real — including the
 * lead-sequence cron, which only stamps a step as sent after a real
 * send succeeds.
 */

import { Resend } from "resend";

export const EMAIL_FROM =
  process.env.RESEND_FROM_EMAIL ||
  "PermitIQ Fleet <support@permitiqfleet.com>";

export function emailEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

let client: Resend | null = null;

function getClient(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!client) client = new Resend(process.env.RESEND_API_KEY);
  return client;
}

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: { filename: string; content: Buffer }[];
}

export interface SendResult {
  sent: boolean;
  /** Set when the email was not sent. */
  reason?: "no_api_key" | "provider_error";
  id?: string;
}

export async function sendEmail(opts: SendEmailOptions): Promise<SendResult> {
  const resend = getClient();
  if (!resend) {
    console.log(
      `[email] RESEND_API_KEY not set — send pending for ${opts.to}: "${opts.subject}"`,
    );
    return { sent: false, reason: "no_api_key" };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
      attachments: opts.attachments?.map((a) => ({
        filename: a.filename,
        content: a.content,
      })),
    });
    if (error) {
      console.error(`[email] Resend error for ${opts.to}:`, error);
      return { sent: false, reason: "provider_error" };
    }
    return { sent: true, id: data?.id };
  } catch (err) {
    console.error(`[email] Send failed for ${opts.to}:`, err);
    return { sent: false, reason: "provider_error" };
  }
}
