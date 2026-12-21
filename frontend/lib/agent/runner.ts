/**
 * Compliance Agent — runner.
 *
 * Called by /api/cron/agent-run with a service-role Supabase client.
 * For every company it:
 *   1. Seeds the standard deadline set for any company that has none
 *      (previously only created when a user opened the Deadlines page),
 *      corrects placeholder dates it has facts for (MCS-150 from the
 *      USDOT number, IRP from the cab-card expiration), keeps linked
 *      jobs in step with their deadline (rules.ts), then generates
 *      filing jobs from compliance_deadlines (the canonical obligation
 *      source).
 *   0. Reads each company's FMCSA carrier record (at most once per 7
 *      days, stored in fmcsa_snapshots; fmcsa-step.ts). It corrects the
 *      MCS-150 deadline from FMCSA's last filing date, feeds the UCR
 *      fleet size, removes data asks FMCSA already answered, and flags
 *      inactive authority or intrastate-only carriers for UCR. Skipped
 *      safely without FMCSA_API_KEY or migration 015.
 *   2. Promotes jobs drafted on a previous run to awaiting_approval.
 *      The agent never approves: the customer approves every filing
 *      (founder decision D1). agent_settings.approval_mode is ignored.
 *   3. Advances upcoming / data_needed / escalated jobs: gathers the
 *      data that exists (ifta_mileage — attempting a live Samsara sync
 *      first when connected — documents, trucks, company profile),
 *      then either drafts the filing or asks the carrier for what is
 *      missing (max 3 asks, then escalated).
 *
 * Email degrades exactly like the leads system: sendEmail resolves
 * { sent: false } when RESEND_API_KEY is absent, and a failed send
 * never counts as an ask and never crashes the run.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { dispatchEmail } from "@/lib/outbox";
import { generateStandardDeadlines } from "@/lib/compliance-deadlines";
import { fetchSamsaraIfta } from "@/lib/samsara";
import type { IftaMileageInput } from "@/lib/ifta";
import { candidateFromDeadline, parseIftaPeriod, periodForDeadline, priorIftaPeriod } from "./generate";
import {
  deadlineStatusFor,
  irpCorrection,
  mcs150Correction,
  promoteDraft,
  reconcileJob,
  ucrDraftFeeIsStale,
  type DateCorrection,
  type RegistrationDoc,
} from "./rules";
import type { FmcsaCarrier } from "@/lib/fmcsa";
import { draftStatusFor, keepFmcsaFlags, mcs150FromFmcsa, mergeFlags } from "./fmcsa-rules";
import { applyFmcsaJobFlags, loadFmcsaCarriers, type FmcsaDeps, type FmcsaRunSummary } from "./fmcsa-step";
import {
  assessData,
  buildDraft,
  type CompanySnapshot,
  type JobData,
  type TruckSnapshot,
} from "./drafts";
import { dataRequestEmail } from "./emails";
import { loadContactStatus, type ContactStatus } from "./contact";
import {
  ASK_INTERVAL_DAYS,
  FILING_TYPE_LABELS,
  MAX_ASKS,
  OPEN_STATUSES,
  makeFlag,
  type FilingJob,
} from "./types";

export interface AgentRunSummary {
  success: boolean;
  companiesProcessed: number;
  jobsCreated: number;
  jobsAdvanced: number;
  draftsCreated: number;
  emailsSent: number;
  emailsPending: number;
  /** Drafts saved to the outbox for staff approval (EMAIL_MODE=approve). */
  draftsQueued: number;
  /** Data requests not drafted because the carrier is not in contact yet (lib/agent/contact.ts). */
  requestsHeld: number;
  escalated: number;
  /** FMCSA step: skipped (with reason) or counts of fetched / reused records. */
  fmcsa?: FmcsaRunSummary;
  errors: string[];
  timestamp: string;
}

type Db = SupabaseClient;

function dateStr(d: Date): string {
  return d.toISOString().split("T")[0];
}

function daysBetween(a: Date, b: Date): number {
  return Math.floor((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

async function logEvent(
  db: Db,
  companyId: string,
  jobId: string | null,
  eventType: string,
  message: string,
): Promise<void> {
  const { error } = await db.from("agent_events").insert({
    company_id: companyId,
    job_id: jobId,
    event_type: eventType,
    message,
  });
  if (error) console.error("[agent] failed to log event:", error.message);
}

async function updateJob(db: Db, jobId: string, patch: Record<string, unknown>): Promise<void> {
  const { error } = await db.from("filing_jobs").update(patch).eq("id", jobId);
  if (error) console.error("[agent] failed to update job:", error.message);
}

// --- Job generation ---

async function generateJobs(
  db: Db,
  company: CompanySnapshot,
  carrier: FmcsaCarrier | undefined,
  now: Date,
  summary: AgentRunSummary,
): Promise<void> {
  await ensureStandardDeadlines(db, company);
  await withdrawAutoOpenedBoc3(db, company);
  await correctDeadlineDates(db, company, carrier, now);
  await reconcileLinkedJobs(db, company, now);
  await refreshStaleUcrDrafts(db, company, now);

  const { data: deadlines } = await db
    .from("compliance_deadlines")
    .select("*")
    .eq("company_id", company.id)
    .in("status", ["upcoming", "due_soon", "overdue"]);

  for (const deadline of deadlines ?? []) {
    const candidate = candidateFromDeadline(deadline, now);
    if (!candidate) continue;

    // A job already linked to this deadline (even under an older period
    // label) is the same obligation: reconcileLinkedJobs keeps it in
    // step, so never open a second job for it.
    const { data: linked } = await db
      .from("filing_jobs")
      .select("id")
      .eq("company_id", company.id)
      .eq("deadline_id", deadline.id)
      .limit(1);
    if (linked && linked.length > 0) continue;

    const { data: existing } = await db
      .from("filing_jobs")
      .select("id, status, due_date")
      .eq("company_id", company.id)
      .eq("filing_type", candidate.filingType)
      .eq("period", candidate.period)
      .maybeSingle();

    if (!existing) {
      const { data: job, error } = await db
        .from("filing_jobs")
        .insert({
          company_id: company.id,
          truck_id: candidate.truckId,
          deadline_id: candidate.deadlineId,
          filing_type: candidate.filingType,
          period: candidate.period,
          due_date: candidate.dueDate,
          status: "upcoming",
        })
        .select("id")
        .single();
      if (!error && job) {
        summary.jobsCreated++;
        await logEvent(
          db,
          company.id,
          job.id,
          "job_created",
          `Agent opened the ${FILING_TYPE_LABELS[candidate.filingType]} job for ${candidate.period} (due ${candidate.dueDate}).`,
        );
      }
    } else if (existing.status === "upcoming" && existing.due_date !== candidate.dueDate) {
      await updateJob(db, existing.id, { due_date: candidate.dueDate });
    }
  }
}

/**
 * Deadlines were only created when a user first opened the Deadlines
 * page, so most companies had none and the agent could not see their
 * IFTA / 2290 / UCR / MCS-150 / IRP obligations. Seed the same
 * standard set here for any company with no deadlines at all.
 */
async function ensureStandardDeadlines(db: Db, company: CompanySnapshot): Promise<void> {
  const { count, error } = await db
    .from("compliance_deadlines")
    .select("id", { count: "exact", head: true })
    .eq("company_id", company.id);
  if (error || (count ?? 0) > 0) return;

  const rows = generateStandardDeadlines(company.id, { usdot: company.usdot_number });

  const { error: insertError } = await db
    .from("compliance_deadlines")
    .insert(rows);
  if (insertError) {
    console.error(`[agent] failed to seed deadlines for ${company.id}:`, insertError.message);
    return;
  }
  await logEvent(
    db,
    company.id,
    null,
    "deadlines_seeded",
    "Agent set up the standard compliance deadlines (IFTA, IRP, Form 2290, UCR, MCS-150) for this company.",
  );
}

/**
 * Earlier versions opened an "initial" BOC-3 job for every company with
 * no BOC-3 filing recorded in PermitIQ. Carriers with operating
 * authority already have a BOC-3 on file with FMCSA, so those jobs
 * asked customers to file something they likely do not need. BOC-3 jobs
 * now come only from an explicit boc3 deadline (see generate.ts).
 * Withdraw the auto-opened ones (no deadline link) that no human has
 * acted on; jobs a human approved, submitted or confirmed are kept.
 */
async function withdrawAutoOpenedBoc3(db: Db, company: CompanySnapshot): Promise<void> {
  const { data: stale } = await db
    .from("filing_jobs")
    .select("id")
    .eq("company_id", company.id)
    .eq("filing_type", "BOC_3")
    .eq("period", "initial")
    .is("deadline_id", null)
    .in("status", ["upcoming", "data_needed", "drafted", "flagged", "awaiting_approval", "escalated"]);
  if (!stale || stale.length === 0) return;

  const ids = stale.map((j: { id: string }) => j.id);
  const { error } = await db.from("filing_jobs").delete().in("id", ids);
  if (error) {
    console.error(`[agent] failed to withdraw BOC-3 jobs for ${company.id}:`, error.message);
    return;
  }
  await logEvent(
    db,
    company.id,
    null,
    "job_withdrawn",
    "Agent withdrew the BOC-3 job it opened automatically: carriers with operating authority already have a BOC-3 on file with FMCSA. Add a BOC-3 deadline if this company needs a new filing.",
  );
}

// --- Deadline accuracy (rules.ts) ---

const ACTIVE_DEADLINE_STATUSES = ["upcoming", "due_soon", "overdue"];

/**
 * Correct placeholder dates on open deadlines from facts we hold:
 * MCS-150 from the USDOT number (49 CFR 390.19T(b)), IRP from the
 * expiration date on the carrier's registration document (cab card).
 * Companies seeded before the USDOT-based MCS-150 date existed kept a
 * Dec 31 placeholder; this fixes them on the next run.
 */
async function correctDeadlineDates(
  db: Db,
  company: CompanySnapshot,
  carrier: FmcsaCarrier | undefined,
  now: Date,
): Promise<void> {
  const { data: rows } = await db
    .from("compliance_deadlines")
    .select("id, deadline_type, due_date, status")
    .eq("company_id", company.id)
    .in("deadline_type", ["mcs150", "irp"])
    .in("status", ACTIVE_DEADLINE_STATUSES);
  if (!rows || rows.length === 0) return;

  let registrationDocs: RegistrationDoc[] | null = null;

  for (const row of rows as Array<{ id: string; deadline_type: string; due_date: string }>) {
    let fix: DateCorrection | null = null;
    if (row.deadline_type === "mcs150") {
      fix = mcs150Correction(company.usdot_number, row.due_date, now);
    } else {
      if (registrationDocs === null) {
        const { data: docs } = await db
          .from("documents")
          .select("file_type, expiration_date")
          .eq("company_id", company.id)
          .eq("file_type", "registration");
        registrationDocs = (docs ?? []) as RegistrationDoc[];
      }
      fix = irpCorrection(registrationDocs, row.due_date, now);
    }
    let dueDate = row.due_date;
    if (fix) {
      const { error } = await db
        .from("compliance_deadlines")
        .update({ due_date: fix.dueDate, status: deadlineStatusFor(fix.dueDate, now) })
        .eq("id", row.id);
      if (error) {
        console.error(`[agent] failed to correct deadline ${row.id}:`, error.message);
        continue;
      }
      await logEvent(db, company.id, null, "deadline_corrected", fix.reason);
      dueDate = fix.dueDate;
    }

    // FMCSA's record of the last MCS-150 wins over the USDOT-digit
    // estimate: it shows a carrier that is already past due.
    if (row.deadline_type === "mcs150" && carrier) {
      const fm = mcs150FromFmcsa(company.usdot_number, carrier, dueDate, now);
      if (!fm) continue;
      const { error } = await db
        .from("compliance_deadlines")
        .update({ due_date: fm.dueDate, status: fm.status })
        .eq("id", row.id);
      if (error) {
        console.error(`[agent] failed to apply FMCSA MCS-150 date to ${row.id}:`, error.message);
        continue;
      }
      await logEvent(db, company.id, null, "deadline_corrected", fm.reason);
    }
  }
}

/**
 * Keep jobs in step with the deadline they were opened from: a corrected
 * date or a new period label (UCR registration year) updates the job in
 * place, or withdraws it when nothing has happened on it yet and the new
 * date is outside the open window. Approved, submitted and confirmed
 * jobs are never touched (rules.ts reconcileJob).
 */
async function reconcileLinkedJobs(db: Db, company: CompanySnapshot, now: Date): Promise<void> {
  const { data: jobRows } = await db
    .from("filing_jobs")
    .select("id, status, period, due_date, filing_type, asks_count, deadline_id")
    .eq("company_id", company.id)
    .not("deadline_id", "is", null)
    .in("status", ["upcoming", "data_needed", "escalated", "drafted", "flagged", "awaiting_approval"]);
  const jobs = (jobRows ?? []) as Array<
    Pick<FilingJob, "id" | "status" | "period" | "due_date" | "filing_type" | "asks_count"> & { deadline_id: string }
  >;
  if (jobs.length === 0) return;

  const deadlineIds = Array.from(new Set(jobs.map((j) => j.deadline_id)));
  const { data: deadlineRows } = await db
    .from("compliance_deadlines")
    .select("id, due_date, status")
    .in("id", deadlineIds);
  const deadlines = new Map(
    ((deadlineRows ?? []) as Array<{ id: string; due_date: string; status: string }>).map((d) => [d.id, d]),
  );

  for (const job of jobs) {
    const deadline = deadlines.get(job.deadline_id);
    if (!deadline || !ACTIVE_DEADLINE_STATUSES.includes(deadline.status)) continue;

    const target = {
      period: periodForDeadline(job.filing_type, deadline.due_date),
      dueDate: deadline.due_date,
    };
    const decision = reconcileJob(job, target, now);
    if (decision.action === "none") continue;

    if (decision.action === "withdraw") {
      const { error } = await db.from("filing_jobs").delete().eq("id", job.id);
      if (error) {
        console.error(`[agent] failed to withdraw job ${job.id}:`, error.message);
        continue;
      }
      await logEvent(db, company.id, null, "job_withdrawn", decision.reason);
      continue;
    }

    if (decision.period !== job.period) {
      // filing_jobs is unique on (company_id, filing_type, period).
      const { data: clash } = await db
        .from("filing_jobs")
        .select("id")
        .eq("company_id", company.id)
        .eq("filing_type", job.filing_type)
        .eq("period", decision.period)
        .neq("id", job.id)
        .limit(1);
      if (clash && clash.length > 0) {
        console.error(
          `[agent] job ${job.id}: another ${job.filing_type} job already holds period ${decision.period}; left unchanged.`,
        );
        continue;
      }
    }

    const patch: Record<string, unknown> = { period: decision.period, due_date: decision.dueDate };
    if (decision.redraft) {
      patch.status = "upcoming";
      patch.draft_payload = null;
      patch.flags = [];
    }
    const { error } = await db.from("filing_jobs").update(patch).eq("id", job.id);
    if (error) {
      console.error(`[agent] failed to reconcile job ${job.id}:`, error.message);
      continue;
    }
    await logEvent(db, company.id, job.id, decision.redraft ? "draft_withdrawn" : "job_updated", decision.reason);
  }
}

/**
 * UCR drafts priced before the fee-table fix carry an unpublished
 * amount. Not yet approved: prepare again. Approved: raise a flag for a
 * person (the customer approved it, so the agent does not change it).
 */
async function refreshStaleUcrDrafts(db: Db, company: CompanySnapshot, now: Date): Promise<void> {
  const { data: jobRows } = await db
    .from("filing_jobs")
    .select("id, status, filing_type, draft_payload, flags")
    .eq("company_id", company.id)
    .eq("filing_type", "UCR")
    .in("status", ["drafted", "flagged", "awaiting_approval", "approved"]);

  for (const job of (jobRows ?? []) as Array<Pick<FilingJob, "id" | "status" | "filing_type" | "draft_payload" | "flags">>) {
    if (!ucrDraftFeeIsStale(job)) continue;

    if (job.status === "approved") {
      const flags = job.flags || [];
      if (flags.some((f) => f.kind === "ucr_fee_outdated")) continue;
      const flag = makeFlag(
        "ucr_fee_outdated",
        "The UCR fee in this draft came from an outdated fee table. Check the amount against the UCR Plan fee brackets (plan.ucr.gov) before paying.",
        "high",
        now,
      );
      await updateJob(db, job.id, { flags: [...flags, flag] });
      await logEvent(db, company.id, job.id, "flags_raised", flag.message);
      continue;
    }

    await updateJob(db, job.id, { status: "upcoming", draft_payload: null, flags: [] });
    await logEvent(
      db,
      company.id,
      job.id,
      "draft_withdrawn",
      "UCR draft withdrawn before approval and will be prepared again: its fee came from an outdated table. The new draft uses the published UCR Plan fee brackets.",
    );
  }
}

// --- Data gathering ---

function aggregateRows(
  rows: Array<{ jurisdiction: string; miles: unknown; fuel_gallons: unknown }>,
): IftaMileageInput[] {
  const map = new Map<string, IftaMileageInput>();
  for (const row of rows) {
    const existing = map.get(row.jurisdiction) ?? {
      jurisdiction: row.jurisdiction,
      miles: 0,
      fuel_gallons: 0,
    };
    existing.miles += Number(row.miles) || 0;
    existing.fuel_gallons += Number(row.fuel_gallons) || 0;
    map.set(row.jurisdiction, existing);
  }
  return Array.from(map.values());
}

async function fetchIftaRows(
  db: Db,
  companyId: string,
  quarter: number,
  year: number,
): Promise<IftaMileageInput[]> {
  const { data } = await db
    .from("ifta_mileage")
    .select("jurisdiction, miles, fuel_gallons")
    .eq("company_id", companyId)
    .eq("quarter", quarter)
    .eq("year", year);
  return aggregateRows(data ?? []);
}

/**
 * Best-effort live Samsara sync for one quarter, mirroring the manual
 * sync in app/api/integrations/samsara (fleet-level rows, truck_id
 * null). Samsara provides miles only — fuel still has to come from
 * the carrier's records. Returns true when rows were written.
 */
async function trySamsaraSync(
  db: Db,
  companyId: string,
  quarter: number,
  year: number,
): Promise<boolean> {
  const { data: integration } = await db
    .from("integrations")
    .select("api_token")
    .eq("company_id", companyId)
    .eq("provider", "samsara")
    .eq("is_active", true)
    .maybeSingle();
  if (!integration?.api_token) return false;

  let results;
  try {
    results = await fetchSamsaraIfta(integration.api_token, quarter, year);
  } catch (err) {
    console.error("[agent] Samsara sync failed:", err);
    return false;
  }
  if (results.length === 0) return false;

  const aggregated = new Map<string, number>();
  for (const vehicle of results) {
    for (const j of vehicle.jurisdictions) {
      aggregated.set(j.state, (aggregated.get(j.state) ?? 0) + j.miles);
    }
  }

  for (const [jurisdiction, miles] of Array.from(aggregated.entries())) {
    const { data: existing } = await db
      .from("ifta_mileage")
      .select("id")
      .eq("company_id", companyId)
      .eq("quarter", quarter)
      .eq("year", year)
      .eq("jurisdiction", jurisdiction)
      .is("truck_id", null)
      .maybeSingle();
    if (existing) {
      await db
        .from("ifta_mileage")
        .update({ miles, updated_at: new Date().toISOString() })
        .eq("id", existing.id);
    } else {
      await db.from("ifta_mileage").insert({
        company_id: companyId,
        truck_id: null,
        quarter,
        year,
        jurisdiction,
        miles,
        fuel_gallons: 0,
      });
    }
  }

  await db
    .from("integrations")
    .update({ last_synced_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq("company_id", companyId)
    .eq("provider", "samsara");

  return true;
}

interface GatheredData {
  data: JobData;
  samsaraSynced: boolean;
}

async function gatherJobData(
  db: Db,
  company: CompanySnapshot,
  job: FilingJob,
): Promise<GatheredData> {
  const [{ data: truckRows }, { data: docRows }] = await Promise.all([
    db
      .from("trucks")
      .select("id, vin, license_plate, state, year, make, model, status")
      .eq("company_id", company.id)
      .limit(500),
    db.from("documents").select("file_type").eq("company_id", company.id),
  ]);

  const trucks = (truckRows ?? []) as TruckSnapshot[];
  const documentTypes = Array.from(
    new Set((docRows ?? []).map((d: { file_type: string }) => d.file_type)),
  );

  let iftaRows: IftaMileageInput[] = [];
  let priorIftaRows: IftaMileageInput[] = [];
  let distanceRows: IftaMileageInput[] = [];
  let samsaraSynced = false;

  if (job.filing_type === "IFTA") {
    const parsed = parseIftaPeriod(job.period);
    if (parsed) {
      iftaRows = await fetchIftaRows(db, company.id, parsed.quarter, parsed.year);
      if (iftaRows.length === 0) {
        samsaraSynced = await trySamsaraSync(db, company.id, parsed.quarter, parsed.year);
        if (samsaraSynced) {
          iftaRows = await fetchIftaRows(db, company.id, parsed.quarter, parsed.year);
        }
      }
      const priorPeriod = priorIftaPeriod(job.period);
      const priorParsed = priorPeriod ? parseIftaPeriod(priorPeriod) : null;
      if (priorParsed) {
        priorIftaRows = await fetchIftaRows(db, company.id, priorParsed.quarter, priorParsed.year);
      }
    }
  }

  if (job.filing_type === "IRP") {
    // Distance records = most recent quarter present in ifta_mileage.
    const { data: latest } = await db
      .from("ifta_mileage")
      .select("quarter, year")
      .eq("company_id", company.id)
      .order("year", { ascending: false })
      .order("quarter", { ascending: false })
      .limit(1);
    if (latest && latest.length > 0) {
      distanceRows = await fetchIftaRows(db, company.id, latest[0].quarter, latest[0].year);
    }
  }

  return {
    data: { company, trucks, documentTypes, iftaRows, priorIftaRows, distanceRows },
    samsaraSynced,
  };
}

// --- Advancement ---

async function handleIncomplete(
  db: Db,
  company: CompanySnapshot,
  job: FilingJob,
  missing: string[],
  now: Date,
  summary: AgentRunSummary,
  contact: ContactStatus,
): Promise<void> {
  // Escalated jobs stay escalated until the data shows up (they are
  // still assessed every run, so a completed data set revives them).
  if (job.status === "escalated") return;

  if (!company.email) {
    await updateJob(db, job.id, { status: "escalated" });
    await logEvent(
      db,
      company.id,
      job.id,
      "escalated",
      `Escalated: no contact email on the company profile, so the agent cannot request the missing data (${missing.join("; ")}).`,
    );
    summary.escalated++;
    summary.jobsAdvanced++;
    return;
  }

  if (job.asks_count >= MAX_ASKS) {
    await updateJob(db, job.id, { status: "escalated" });
    await logEvent(
      db,
      company.id,
      job.id,
      "escalated",
      `Escalated after ${MAX_ASKS} data requests with no response. Still missing: ${missing.join("; ")}.`,
    );
    summary.escalated++;
    summary.jobsAdvanced++;
    return;
  }

  const lastAsk = job.last_ask_at ? new Date(job.last_ask_at) : null;
  const askDue = !lastAsk || daysBetween(lastAsk, now) >= ASK_INTERVAL_DAYS;

  if (!askDue) {
    if (job.status === "upcoming") {
      await updateJob(db, job.id, { status: "data_needed" });
      await logEvent(
        db,
        company.id,
        job.id,
        "data_needed",
        `Waiting on missing data: ${missing.join("; ")}.`,
      );
      summary.jobsAdvanced++;
    }
    return;
  }

  // No cold data requests: wait until PermitIQ has emailed this carrier
  // or someone on the account has signed in recently.
  if (!contact.inContact) {
    summary.requestsHeld++;
    if (job.status === "upcoming") {
      await updateJob(db, job.id, { status: "data_needed" });
      await logEvent(
        db,
        company.id,
        job.id,
        "data_request_waiting",
        `Missing: ${missing.join("; ")}. No email drafted yet: ${contact.reason}.`,
      );
      summary.jobsAdvanced++;
    }
    return;
  }

  const askNumber = job.asks_count + 1;
  const template = dataRequestEmail({
    companyName: company.name,
    filingType: job.filing_type,
    period: job.period,
    dueDate: job.due_date,
    missing,
    jobId: job.id,
    askNumber,
  });
  const result = await dispatchEmail(db, {
    kind: "agent",
    to: company.email,
    subject: template.subject,
    html: template.html,
    text: template.text,
    companyId: company.id,
    jobId: job.id,
    meta: { type: "data_request", ask_number: askNumber, missing },
    dedupeKey: `job:${job.id}:ask:${askNumber}`,
  });

  if (result.queued) {
    // EMAIL_MODE=approve: saved as a draft for staff approval. The ask
    // counts only once the draft is approved and sent (lib/outbox.ts).
    // Stamping last_ask_at keeps the job from being re-assessed for a
    // new ask every run; the dedupe key prevents duplicate drafts.
    await updateJob(db, job.id, {
      status: "data_needed",
      last_ask_at: now.toISOString(),
    });
    if (!result.alreadyQueued) {
      await logEvent(
        db,
        company.id,
        job.id,
        "data_request_drafted",
        `Data request #${askNumber} drafted and waiting for PermitIQ review before it is sent. Missing: ${missing.join("; ")}.`,
      );
      summary.draftsQueued++;
    }
    if (job.status === "upcoming") summary.jobsAdvanced++;
    return;
  }

  if (result.reviewCopySent) {
    // EMAIL_MODE=review: the owner got a review copy; the customer got
    // nothing. Do not count it as an ask, but stamp last_ask_at so the
    // owner gets one copy per ask interval instead of one per run.
    await updateJob(db, job.id, {
      status: "data_needed",
      last_ask_at: now.toISOString(),
    });
    await logEvent(
      db,
      company.id,
      job.id,
      "data_request_held",
      `Data request held for owner review (not sent to the customer). Missing: ${missing.join("; ")}.`,
    );
    summary.emailsPending++;
    if (job.status === "upcoming") summary.jobsAdvanced++;
    return;
  }

  if (result.sent) {
    await updateJob(db, job.id, {
      status: "data_needed",
      asks_count: askNumber,
      last_ask_at: now.toISOString(),
    });
    await logEvent(
      db,
      company.id,
      job.id,
      "data_requested",
      `Data request #${askNumber} sent to ${company.email}. Missing: ${missing.join("; ")}.`,
    );
    summary.emailsSent++;
    summary.jobsAdvanced++;
  } else {
    // No RESEND_API_KEY (or provider error): the ask does not count
    // and the job simply waits in data_needed — same contract as the
    // lead-sequence cron.
    if (job.status === "upcoming") {
      await updateJob(db, job.id, { status: "data_needed" });
      summary.jobsAdvanced++;
    }
    await logEvent(
      db,
      company.id,
      job.id,
      "data_request_pending",
      `Data request could not be sent (${result.reason ?? "unknown"}). Missing: ${missing.join("; ")}.`,
    );
    summary.emailsPending++;
  }
}

async function advanceCompanyJobs(
  db: Db,
  company: CompanySnapshot,
  carrier: FmcsaCarrier | undefined,
  now: Date,
  summary: AgentRunSummary,
  contact: ContactStatus,
): Promise<void> {
  const { data: jobRows, error } = await db
    .from("filing_jobs")
    .select("*")
    .eq("company_id", company.id)
    .in("status", OPEN_STATUSES)
    .order("due_date", { ascending: true });
  if (error) {
    summary.errors.push(`company ${company.id}: ${error.message}`);
    return;
  }
  const jobs = (jobRows ?? []) as FilingJob[];

  // Phase A: promote jobs drafted on a previous run. Always to
  // awaiting_approval: only the customer approves (promoteDraft).
  for (const job of jobs) {
    const promotion = promoteDraft(job);
    if (!promotion) continue;
    await updateJob(db, job.id, { status: promotion.status });
    await logEvent(db, company.id, job.id, "awaiting_approval", promotion.message);
    summary.jobsAdvanced++;
  }

  // Phase B: assess and draft the jobs that still need data or a draft.
  for (const job of jobs) {
    if (job.status !== "upcoming" && job.status !== "data_needed" && job.status !== "escalated") {
      continue;
    }

    const { data, samsaraSynced } = await gatherJobData(db, company, job);
    data.fmcsa = carrier ?? null;
    if (samsaraSynced) {
      await logEvent(
        db,
        company.id,
        job.id,
        "data_synced",
        `Synced jurisdiction mileage from Samsara for ${job.period}.`,
      );
    }

    const assessment = assessData(job.filing_type, job.period, data);
    if (!assessment.complete) {
      await handleIncomplete(db, company, job, assessment.missing, now, summary, contact);
      continue;
    }

    const quarterYear =
      job.filing_type === "IFTA" ? parseIftaPeriod(job.period) : null;
    const draft = buildDraft(job.filing_type, job.period, quarterYear, data, now);
    const payload = draft.payload;
    // FMCSA flags already on the job survive the redraft (resolved or not).
    const { flags } = mergeFlags(keepFmcsaFlags(job.flags), draft.flags);
    const newStatus = draftStatusFor(flags);
    await updateJob(db, job.id, {
      status: newStatus,
      draft_payload: payload,
      flags,
    });
    await logEvent(
      db,
      company.id,
      job.id,
      "draft_created",
      job.status === "escalated"
        ? "Data is now complete — draft prepared and the job is back on track."
        : `Draft prepared for ${FILING_TYPE_LABELS[job.filing_type]} (${job.period}).`,
    );
    if (flags.length > 0) {
      await logEvent(
        db,
        company.id,
        job.id,
        "flags_raised",
        `${flags.length} flag${flags.length === 1 ? "" : "s"} raised: ${flags.map((f) => f.message).join(" ")}`,
      );
    }
    summary.draftsCreated++;
    summary.jobsAdvanced++;
  }
}

// --- Entry point ---

export async function runAgent(
  db: Db,
  now: Date = new Date(),
  fmcsaDeps: FmcsaDeps = {},
): Promise<AgentRunSummary> {
  const summary: AgentRunSummary = {
    success: true,
    companiesProcessed: 0,
    jobsCreated: 0,
    jobsAdvanced: 0,
    draftsCreated: 0,
    emailsSent: 0,
    emailsPending: 0,
    draftsQueued: 0,
    requestsHeld: 0,
    escalated: 0,
    errors: [],
    timestamp: now.toISOString(),
  };

  // Defensive: if migration 010 has not been run, report and stop —
  // never crash the cron fleet.
  const { error: probeError } = await db
    .from("filing_jobs")
    .select("id", { count: "exact", head: true });
  if (probeError) {
    summary.success = false;
    summary.errors.push(
      `filing_jobs is not available (${probeError.message}). Run migration 010_agent.sql in Supabase.`,
    );
    return summary;
  }

  const { data: companies, error: companiesError } = await db
    .from("companies")
    .select("id, name, email, usdot_number, mc_number, address, city, state, zip_code, phone");
  if (companiesError) {
    summary.success = false;
    summary.errors.push(`companies query failed: ${companiesError.message}`);
    return summary;
  }

  // FMCSA records for every company, before the per-company work. Never
  // throws; skipped (and reported) without a key or migration 015.
  let fmcsa: Awaited<ReturnType<typeof loadFmcsaCarriers>>;
  try {
    fmcsa = await loadFmcsaCarriers(db, (companies ?? []) as CompanySnapshot[], now, fmcsaDeps);
  } catch (err) {
    console.error("[agent] FMCSA step failed:", err);
    fmcsa = {
      carriers: new Map(),
      summary: {
        status: "skipped",
        reason: `FMCSA step failed: ${err instanceof Error ? err.message : "unknown error"}`,
        fetched: 0,
        reused: 0,
        notFound: 0,
        failed: 0,
      },
    };
  }
  summary.fmcsa = fmcsa.summary;

  // Who the agent may email yet (lib/agent/contact.ts). Never throws:
  // on any failure every company is held, so nothing is drafted cold.
  let contacts: Map<string, ContactStatus>;
  try {
    contacts = await loadContactStatus(
      db,
      ((companies ?? []) as CompanySnapshot[]).map((c) => c.id),
      now,
    );
  } catch (err) {
    console.error("[agent] contact lookup failed:", err);
    contacts = new Map();
  }
  const holdAll: ContactStatus = { inContact: false, reason: "contact lookup failed" };

  for (const company of (companies ?? []) as CompanySnapshot[]) {
    summary.companiesProcessed++;
    try {
      const carrier = fmcsa.carriers.get(company.id);
      await generateJobs(db, company, carrier, now, summary);
      await advanceCompanyJobs(db, company, carrier, now, summary, contacts.get(company.id) ?? holdAll);
      await applyFmcsaJobFlags(db, company, carrier, now);
    } catch (err) {
      console.error(`[agent] company ${company.id} failed:`, err);
      summary.errors.push(
        `company ${company.id}: ${err instanceof Error ? err.message : "unknown error"}`,
      );
    }
  }

  if (summary.errors.length > 0) summary.success = false;
  return summary;
}
