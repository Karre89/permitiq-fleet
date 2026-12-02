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
  const subject = `Action needed: ${label} (${opts.period}) — information missing`;
  const link = `${appUrl()}/dashboard/agent/${opts.jobId}`;
  const finalAsk = opts.askNumber >= 3;

  const missingHtml = opts.missing.map((m) => `<li style="margin:0 0 6px;">${m}</li>`).join("");
  const missingText = opts.missing.map((m) => `- ${m}`).join("\n");

  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f8fafc;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#334155;font-size:15px;line-height:1.6;">
    <p style="margin:0 0 16px;">Hi ${opts.companyName} team,</p>
    <p style="margin:0 0 16px;">Your PermitIQ compliance agent is preparing your <strong>${label}</strong> for <strong>${opts.period}</strong> (due ${opts.dueDate}), but some information is missing:</p>
    <ul style="margin:0 0 16px;padding-left:20px;">${missingHtml}</ul>
    <p style="margin:24px 0;"><a href="${link}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:8px;">Review this filing</a></p>
    ${finalAsk ? `<p style="margin:0 0 16px;">This is the third request for this filing. If the information isn't added, the filing will be escalated for manual follow-up so it doesn't slip past its deadline.</p>` : ""}
    <p style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;">
      PermitIQ Fleet — trucking compliance, tracked and filed.<br/>
      You're receiving this because the compliance agent is enabled on your account.
    </p>
  </div>
</body>
</html>`;

  const text = [
    `Hi ${opts.companyName} team,`,
    ``,
    `Your PermitIQ compliance agent is preparing your ${label} for ${opts.period} (due ${opts.dueDate}), but some information is missing:`,
    ``,
    missingText,
    ``,
    `Review this filing: ${link}`,
    finalAsk
      ? `\nThis is the third request for this filing. If the information isn't added, the filing will be escalated for manual follow-up so it doesn't slip past its deadline.`
      : ``,
    ``,
    `PermitIQ Fleet — trucking compliance, tracked and filed.`,
  ].join("\n");

  return { subject, html, text };
}
