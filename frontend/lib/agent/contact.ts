/**
 * Compliance Agent: may the agent email this carrier yet?
 *
 * A data request ("information missing") is a cold, functional email.
 * Sent to a carrier who signed up months ago and has heard nothing
 * since, it reads as spam and lands before any personal follow-up. So
 * the agent drafts one only when the carrier is in contact:
 *
 *   - PermitIQ already sent this company an email (any approved
 *     outbox email: a welcome-back, an earlier data request), or
 *   - someone on the company's account signed in within the last
 *     ENGAGED_SIGN_IN_DAYS days.
 *
 * Otherwise the job waits in data_needed with no email. When either
 * condition becomes true, the next run drafts the request as usual.
 *
 * If the lookup fails, the answer is "not in contact": holding an email
 * is safe, sending one by mistake is not.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

export const ENGAGED_SIGN_IN_DAYS = 30;

export interface ContactStatus {
  inContact: boolean;
  reason: string;
}

/** Pure decision from what we know about the company. */
export function contactDecision(input: {
  sentEmailCount: number;
  lastSignIns: Array<string | null | undefined>;
  now: Date;
}): ContactStatus {
  if (input.sentEmailCount > 0) {
    return { inContact: true, reason: "PermitIQ has already emailed this company" };
  }
  const cutoff = input.now.getTime() - ENGAGED_SIGN_IN_DAYS * 24 * 60 * 60 * 1000;
  const recent = input.lastSignIns
    .filter((s): s is string => Boolean(s))
    .map((s) => new Date(s).getTime())
    .filter((t) => Number.isFinite(t) && t >= cutoff);
  if (recent.length > 0) {
    return {
      inContact: true,
      reason: `someone on the account signed in within the last ${ENGAGED_SIGN_IN_DAYS} days`,
    };
  }
  return {
    inContact: false,
    reason: `no email from PermitIQ yet and no sign-in in the last ${ENGAGED_SIGN_IN_DAYS} days`,
  };
}

type AdminLike = {
  auth?: {
    admin?: {
      listUsers?: (opts: { page: number; perPage: number }) => Promise<{
        data: { users: Array<{ id: string; last_sign_in_at?: string | null }> } | null;
        error: { message: string } | null;
      }>;
    };
  };
};

/** Last sign-in per auth user id, or an empty map when unavailable. */
async function loadLastSignIns(db: SupabaseClient): Promise<Map<string, string | null>> {
  const out = new Map<string, string | null>();
  const admin = (db as unknown as AdminLike).auth?.admin;
  if (!admin?.listUsers) return out;
  const perPage = 1000;
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.listUsers({ page, perPage });
    if (error || !data) {
      console.error("[agent] listUsers failed:", error?.message);
      return out;
    }
    for (const u of data.users) out.set(u.id, u.last_sign_in_at ?? null);
    if (data.users.length < perPage) break;
  }
  return out;
}

/** Contact status for every company, one lookup per table. */
export async function loadContactStatus(
  db: SupabaseClient,
  companyIds: string[],
  now: Date,
): Promise<Map<string, ContactStatus>> {
  const result = new Map<string, ContactStatus>();
  const hold = (reason: string) => {
    for (const id of companyIds) result.set(id, { inContact: false, reason });
    return result;
  };
  if (companyIds.length === 0) return result;

  const { data: sent, error: sentError } = await db
    .from("outbound_emails")
    .select("company_id")
    .eq("status", "sent")
    .in("company_id", companyIds);
  if (sentError) return hold(`could not check sent emails (${sentError.message})`);

  const { data: profiles, error: profilesError } = await db
    .from("profiles")
    .select("id, company_id")
    .in("company_id", companyIds);
  if (profilesError) return hold(`could not check account sign-ins (${profilesError.message})`);

  const signIns = await loadLastSignIns(db);

  const sentCount = new Map<string, number>();
  for (const row of (sent ?? []) as Array<{ company_id: string }>) {
    sentCount.set(row.company_id, (sentCount.get(row.company_id) ?? 0) + 1);
  }
  const usersByCompany = new Map<string, string[]>();
  for (const p of (profiles ?? []) as Array<{ id: string; company_id: string }>) {
    const list = usersByCompany.get(p.company_id) ?? [];
    list.push(p.id);
    usersByCompany.set(p.company_id, list);
  }

  for (const id of companyIds) {
    result.set(
      id,
      contactDecision({
        sentEmailCount: sentCount.get(id) ?? 0,
        lastSignIns: (usersByCompany.get(id) ?? []).map((u) => signIns.get(u)),
        now,
      }),
    );
  }
  return result;
}
