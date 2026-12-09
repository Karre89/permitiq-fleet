/**
 * Email sending via Resend, behind a delivery switch.
 *
 * Two independent conditions decide whether anything reaches a customer:
 *
 * 1. RESEND_API_KEY. Without it nothing is sent; callers log the send as
 *    pending (reason "no_api_key").
 *
 * 2. EMAIL_MODE, which applies to automated email (kind "agent" and
 *    "marketing"). Transactional email (kind "transactional": a reply to
 *    something the recipient just did, such as requesting the checklist)
 *    is not affected.
 *      off      nothing automated is sent             (reason "email_off")
 *      approve  automated email is saved as a draft in outbound_emails
 *               and sent only when staff approve it in /staff/outbox.
 *               Callers queue through lib/outbox.ts; a direct send in
 *               this mode is refused             (reason "needs_approval")
 *      review   agent email goes to EMAIL_REVIEW_TO instead of the
 *               customer, marked as a review copy; marketing is held
 *                                                     (reason "held_for_review")
 *      live     automated email goes to the real recipient
 *    Unset or unrecognised means "approve", so adding the API key alone
 *    never emails customers.
 *
 * A held or review send returns sent=false, so callers never record it as
 * delivered to the customer.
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

export type EmailKind = "transactional" | "agent" | "marketing";
export type EmailMode = "off" | "approve" | "review" | "live";

export function emailMode(): EmailMode {
  const raw = (process.env.EMAIL_MODE || "").trim().toLowerCase();
  if (raw === "live") return "live";
  if (raw === "off") return "off";
  if (raw === "review") return process.env.EMAIL_REVIEW_TO ? "review" : "off";
  return "approve";
}

export interface SendEmailOptions {
  /** Defaults to "transactional". Automated sends must say "agent" or "marketing". */
  kind?: EmailKind;
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: { filename: string; content: Buffer }[];
  replyTo?: string;
}

export interface SendResult {
  sent: boolean;
  /** Set when the email was not sent to the intended recipient. */
  reason?: "no_api_key" | "provider_error" | "email_off" | "held_for_review" | "needs_approval";
  /** True when a review copy went to EMAIL_REVIEW_TO instead. */
  reviewCopySent?: boolean;
  id?: string;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (c) =>
    c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&quot;",
  );
}

export async function sendEmail(opts: SendEmailOptions): Promise<SendResult> {
  const kind = opts.kind ?? "transactional";
  if (kind !== "transactional") {
    const mode = emailMode();
    if (mode === "approve") {
      console.log(`[email] EMAIL_MODE approve: ${kind} email to ${opts.to} must be queued, not sent: "${opts.subject}"`);
      return { sent: false, reason: "needs_approval" };
    }
    if (mode === "off") {
      console.log(`[email] EMAIL_MODE off: ${kind} email to ${opts.to} not sent: "${opts.subject}"`);
      return { sent: false, reason: "email_off" };
    }
    if (mode === "review") {
      if (kind === "marketing") {
        console.log(`[email] EMAIL_MODE review: marketing email to ${opts.to} held: "${opts.subject}"`);
        return { sent: false, reason: "held_for_review" };
      }
      const reviewTo = process.env.EMAIL_REVIEW_TO as string;
      const copy = await deliver({
        ...opts,
        to: reviewTo,
        subject: `[REVIEW] ${opts.subject}`,
        html:
          `<div style="border:2px solid #FF6A00;padding:12px;margin-bottom:16px;font-family:sans-serif;font-size:14px">` +
          `<strong>Review copy. Not sent to the customer.</strong><br>` +
          `Would have gone to: ${escapeHtml(opts.to)}<br>` +
          `To let emails like this reach customers, set EMAIL_MODE=live in Vercel.</div>` +
          opts.html,
        text:
          `REVIEW COPY. NOT SENT TO THE CUSTOMER.
Would have gone to: ${opts.to}
` +
          `To let emails like this reach customers, set EMAIL_MODE=live in Vercel.

` +
          opts.text,
      });
      if (!copy.sent) return copy;
      return { sent: false, reason: "held_for_review", reviewCopySent: true, id: copy.id };
    }
  }
  return deliver(opts);
}

async function deliver(opts: SendEmailOptions): Promise<SendResult> {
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
      ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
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

/**
 * Send an email a staff member has approved in the outbox. Bypasses
 * EMAIL_MODE (the approval is the gate) but still needs RESEND_API_KEY.
 */
export async function sendApprovedEmail(opts: Omit<SendEmailOptions, "kind">): Promise<SendResult> {
  return deliver(opts);
}
