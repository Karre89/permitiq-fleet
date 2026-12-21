/**
 * Compliance Agent — data-request email.
 *
 * Sent by the agent runner when a filing job is blocked on missing
 * data. Copy is functional, not marketing: what filing, what is
 * missing, where to fix it. Sends go through lib/email.ts, so with no
 * RESEND_API_KEY the send resolves as "pending" and the runner does
 * not count the ask.
 */

import type { EmailTemplate } from "@/lib/email-templates";
import { FILING_TYPE_LABELS, type FilingJobType } from "./types";

function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "https://permitiqfleet.com";
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-12-31" -> "December 31, 2026" (calendar day, no time zone). */
export function readableDate(dateStr: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (!m) return dateStr;
  return `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
}

/**
 * What the filing is for, in words a carrier uses. The UCR period is the
 * registration year (a filing due Dec 31, 2026 is the 2027 registration),
 * so it is named as such instead of a bare year next to a 2026 due date.
 */
export function filingPeriodLabel(filingType: FilingJobType, period: string): string {
  const q = /^(\d{4})-Q([1-4])$/.exec(period);
  if (filingType === "IFTA" && q) return `Q${q[2]} ${q[1]}`;
  if (filingType === "UCR" && /^\d{4}$/.test(period)) return `the ${period} registration year`;
  if (period === "initial") return "your new authority";
  return period;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Missing-item text from the rules uses an em dash as a separator; show a colon. */
function cleanItem(s: string): string {
  return s.replace(/\s+\u2014\s+/g, ": ");
}

export function dataRequestEmail(opts: {
  companyName: string;
  filingType: FilingJobType;
  period: string;
  dueDate: string;
  missing: string[];
  jobId: string;
  askNumber: number;
}): EmailTemplate {
  const label = FILING_TYPE_LABELS[opts.filingType];
  const forWhat = filingPeriodLabel(opts.filingType, opts.period);
  const due = readableDate(opts.dueDate);
  const subject = `${label} for ${forWhat}: a few details needed by ${due}`;
  const link = `${appUrl()}/dashboard/agent/${opts.jobId}`;
  const finalAsk = opts.askNumber >= 3;
  const items = opts.missing.map(cleanItem);

  const intro = `We're getting your ${label} for ${forWhat} ready for ${opts.companyName}. It's due ${due}, and we need a few details from you first:`;
  const closing = `Once these are added in your dashboard, we'll prepare the filing and send it to you to approve. Nothing is filed without your OK.`;
  const finalText = `This is our third request for this filing. If we still can't get the details, a person on our team will follow up so the deadline isn't missed.`;

  const missingHtml = items.map((m) => `<li style="margin:0 0 6px;">${escapeHtml(m)}</li>`).join("");
  const missingText = items.map((m) => `- ${m}`).join("\n");

  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f8fafc;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#334155;font-size:15px;line-height:1.6;">
    <p style="margin:0 0 16px;">Hi,</p>
    <p style="margin:0 0 16px;">${escapeHtml(intro)}</p>
    <ul style="margin:0 0 16px;padding-left:20px;">${missingHtml}</ul>
    <p style="margin:0 0 16px;">${escapeHtml(closing)}</p>
    <p style="margin:24px 0;"><a href="${link}" style="display:inline-block;background:#FF6A00;color:#0B0F14;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:8px;">Add the details</a></p>
    ${finalAsk ? `<p style="margin:0 0 16px;">${escapeHtml(finalText)}</p>` : ""}
    <p style="margin:0 0 16px;">Questions? Just reply to this email.</p>
    <p style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;">
      PermitIQ Fleet, trucking compliance tracked and filed.<br/>
      You're receiving this because you have a PermitIQ Fleet account.
    </p>
  </div>
</body>
</html>`;

  const text = [
    `Hi,`,
    ``,
    intro,
    ``,
    missingText,
    ``,
    closing,
    ``,
    `Add the details: ${link}`,
    finalAsk ? `\n${finalText}` : ``,
    ``,
    `Questions? Just reply to this email.`,
    ``,
    `PermitIQ Fleet, trucking compliance tracked and filed.`,
  ].join("\n");

  return { subject, html, text };
}
