/**
 * Email outbox: automated customer email waits for staff approval.
 *
 * With EMAIL_MODE=approve (the default), the agent and the lead-sequence
 * cron call dispatchEmail(), which saves a draft in outbound_emails
 * instead of sending. Staff review drafts in /staff/outbox; approving one
 * sends it (sendApprovedEmail) and then applies its side effects
 * (applySentEffects), e.g. counting an agent data request as asked.
 *
 * All functions take a service-role Supabase client.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { emailMode, sendEmail, type EmailKind, type SendResult } from "@/lib/email";

export type OutboxKind = "agent" | "marketing" | "outreach";

export type OutboxMeta =
  | { type: "data_request"; ask_number: number; missing?: string[] }
  | { type: "lead_sequence"; step: 2 | 3 }
  | { type: "outreach" }
  | Record<string, never>;

export interface OutboxDraft {
  kind: OutboxKind;
  to: string;
  subject: string;
  html: string;
  text: string;
  companyId?: string | null;
  jobId?: string | null;
  leadId?: string | null;
  meta?: OutboxMeta;
  /** One draft per logical email; a repeat with the same key is ignored. */
  dedupeKey: string;
  createdBy?: string;
}

export interface OutboxRow {
  id: string;
  kind: OutboxKind;
  company_id: string | null;
  job_id: string | null;
  lead_id: string | null;
  to_email: string;
  subject: string;
  html: string;
  text_body: string;
  meta: OutboxMeta;
  dedupe_key: string | null;
  status: "draft" | "sent" | "rejected" | "failed";
  created_by: string;
  created_at: string;
  edited: boolean;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  sent_at: string | null;
  provider_id: string | null;
  error: string | null;
}

export type DispatchResult =
  | (SendResult & { queued?: false })
  | { sent: false; queued: true; alreadyQueued: boolean; draftId?: string };

/**
 * Save a draft. Returns alreadyQueued=true if the dedupe key exists; an
 * existing unedited draft is refreshed with the new content.
 */
export async function queueEmail(
  db: SupabaseClient,
  draft: OutboxDraft,
): Promise<{ queued: boolean; alreadyQueued: boolean; draftId?: string; error?: string }> {
  const { data, error } = await db
    .from("outbound_emails")
    .upsert(
      {
        kind: draft.kind,
        to_email: draft.to,
        subject: draft.subject,
        html: draft.html,
        text_body: draft.text,
        company_id: draft.companyId ?? null,
        job_id: draft.jobId ?? null,
        lead_id: draft.leadId ?? null,
        meta: draft.meta ?? {},
        dedupe_key: draft.dedupeKey,
        created_by: draft.createdBy ?? "agent",
      },
      { onConflict: "dedupe_key", ignoreDuplicates: true },
    )
    .select("id");

  if (error) {
    console.error("[outbox] queue failed:", error.message);
    return { queued: false, alreadyQueued: false, error: error.message };
  }
  const row = (data ?? [])[0] as { id: string } | undefined;
  if (!row) {
    // Same logical email already exists. If it is still a draft staff
    // have not edited, bring its content up to date (e.g. a corrected
    // period label or due date). Sent, rejected and edited drafts are
    // never touched.
    const { error: refreshError } = await db
      .from("outbound_emails")
      .update({
        to_email: draft.to,
        subject: draft.subject,
        html: draft.html,
        text_body: draft.text,
        meta: draft.meta ?? {},
      })
      .eq("dedupe_key", draft.dedupeKey)
      .eq("status", "draft")
      .eq("edited", false);
    if (refreshError) console.error("[outbox] draft refresh failed:", refreshError.message);
  }
  return { queued: true, alreadyQueued: !row, draftId: row?.id };
}

/**
 * Send or queue according to EMAIL_MODE. In approve mode, automated email
 * becomes a draft; in every other mode it goes through sendEmail().
 */
export async function dispatchEmail(
  db: SupabaseClient,
  draft: OutboxDraft & { kind: Exclude<EmailKind, "transactional"> },
): Promise<DispatchResult> {
  if (emailMode() === "approve") {
    const q = await queueEmail(db, draft);
    if (!q.queued) return { sent: false, reason: "provider_error" };
    return { sent: false, queued: true, alreadyQueued: q.alreadyQueued, draftId: q.draftId };
  }
  return sendEmail({
    kind: draft.kind,
    to: draft.to,
    subject: draft.subject,
    html: draft.html,
    text: draft.text,
  });
}

/** Apply what sending an approved draft means for the rest of the system. */
export async function applySentEffects(
  db: SupabaseClient,
  row: OutboxRow,
  now: Date,
  approvedByEmail: string,
): Promise<void> {
  const meta = (row.meta ?? {}) as Record<string, unknown>;

  if (meta.type === "data_request" && row.job_id) {
    const askNumber = Number(meta.ask_number) || 1;
    const { data: job } = await db
      .from("filing_jobs")
      .select("asks_count")
      .eq("id", row.job_id)
      .maybeSingle();
    if (job) {
      await db
        .from("filing_jobs")
        .update({
          asks_count: Math.max(job.asks_count ?? 0, askNumber),
          last_ask_at: now.toISOString(),
        })
        .eq("id", row.job_id);
    }
  }

  if (meta.type === "lead_sequence" && row.lead_id) {
    const step = Number(meta.step);
    if (step === 2 || step === 3) {
      await db
        .from("leads")
        .update({
          [`email${step}_sent_at`]: now.toISOString(),
          sequence_step: step,
          updated_at: now.toISOString(),
        })
        .eq("id", row.lead_id);
    }
  }

  if (row.company_id) {
    await db.from("agent_events").insert({
      company_id: row.company_id,
      job_id: row.job_id,
      event_type: "email_sent",
      message: `Email "${row.subject}" sent to ${row.to_email} (approved by ${approvedByEmail}${row.edited ? ", edited before sending" : ""}).`,
    });
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (c) =>
    c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&quot;",
  );
}

/** HTML body for a draft whose text was edited in the outbox. */
export function textToHtml(text: string): string {
  const paragraphs = text
    .trim()
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px;">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#ffffff;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#334155;font-size:15px;line-height:1.6;">
${paragraphs}
  </div>
</body>
</html>`;
}
