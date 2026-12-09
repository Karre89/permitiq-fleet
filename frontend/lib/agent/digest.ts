/**
 * Daily owner digest, sent after the agent run when anything needs a
 * human: emails waiting in the outbox, jobs awaiting approval, escalated
 * or flagged jobs. Goes to every staff member. Sent as transactional mail
 * (it is addressed to PermitIQ staff, not customers).
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { emailEnabled, sendEmail } from "@/lib/email";
import { staffEmails } from "@/lib/staff";
import type { AgentRunSummary } from "./runner";

function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "https://permitiqfleet.com";
}

export async function sendOwnerDigest(
  db: SupabaseClient,
  summary: AgentRunSummary,
): Promise<{ sent: boolean; reason?: string }> {
  if (!emailEnabled()) return { sent: false, reason: "no_api_key" };

  const count = async (table: string, column: string, values: string[]) => {
    const { count: n } = await db
      .from(table)
      .select("id", { count: "exact", head: true })
      .in(column, values);
    return n ?? 0;
  };

  const drafts = await count("outbound_emails", "status", ["draft"]);
  const awaiting = await count("filing_jobs", "status", ["awaiting_approval"]);
  const escalated = await count("filing_jobs", "status", ["escalated", "flagged"]);

  if (drafts + awaiting + escalated === 0 && summary.errors.length === 0) {
    return { sent: false, reason: "nothing_to_report" };
  }

  const to = await staffEmails(db);
  if (to.length === 0) return { sent: false, reason: "no_staff" };

  const lines: string[] = [];
  if (drafts > 0) lines.push(`${drafts} email${drafts === 1 ? "" : "s"} waiting for your approval: ${appUrl()}/staff/outbox`);
  if (awaiting > 0) lines.push(`${awaiting} filing${awaiting === 1 ? "" : "s"} waiting for customer approval`);
  if (escalated > 0) lines.push(`${escalated} job${escalated === 1 ? "" : "s"} escalated or flagged (need a person)`);
  if (summary.errors.length > 0) lines.push(`${summary.errors.length} agent error${summary.errors.length === 1 ? "" : "s"}: ${summary.errors.join(" | ")}`);

  const runLine =
    `Last run: ${summary.companiesProcessed} companies, ${summary.jobsCreated} jobs opened, ` +
    `${summary.draftsCreated} drafts prepared, ${summary.draftsQueued} emails drafted, ${summary.escalated} escalated.`;

  const subject =
    drafts > 0
      ? `PermitIQ: ${drafts} email${drafts === 1 ? "" : "s"} to approve`
      : "PermitIQ: items need attention";

  const text = [
    "Good morning,",
    "",
    "What needs you today:",
    ...lines.map((l) => `- ${l}`),
    "",
    runLine,
    "",
    `Outbox: ${appUrl()}/staff/outbox`,
  ].join("\n");

  const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<!DOCTYPE html><html><body style="margin:0;background:#f8fafc;">
<div style="max-width:560px;margin:0 auto;padding:28px 24px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#334155;font-size:15px;line-height:1.6;">
<p style="margin:0 0 12px;">Good morning,</p>
<p style="margin:0 0 8px;"><strong>What needs you today:</strong></p>
<ul style="margin:0 0 16px;padding-left:20px;">${lines.map((l) => `<li style="margin:0 0 6px;">${esc(l)}</li>`).join("")}</ul>
<p style="margin:0 0 20px;color:#64748b;font-size:13px;">${esc(runLine)}</p>
<p style="margin:0;"><a href="${appUrl()}/staff/outbox" style="display:inline-block;background:#FF6A00;color:#0B0F14;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:6px;">Open the outbox</a></p>
</div></body></html>`;

  let sentAny = false;
  for (const address of to) {
    const r = await sendEmail({ kind: "transactional", to: address, subject, html, text });
    sentAny = sentAny || r.sent;
  }
  return { sent: sentAny, reason: sentAny ? undefined : "provider_error" };
}
