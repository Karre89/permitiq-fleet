# Round Five — The Compliance Agent, v1 (2026-12-01)

Branch: `muse/round-five-agent` (from `muse/round-four-design`).
Local commits only — not pushed.

The owner approved the build and both recommended v1 settings:
**(1) every filing requires human approval** and **(2) submission
stays a human portal action** — the agent prepares to one click, a
human submits in the government portal and records the confirmation.
Both boundaries are enforced in code, not just documented (see
"v1 boundaries" below).

## What shipped

| Piece | File(s) |
|---|---|
| Migration 010 | `frontend/migrations/010_agent.sql` |
| Engine | `frontend/lib/agent/` — `types.ts`, `generate.ts`, `drafts.ts`, `emails.ts`, `runner.ts` |
| Cron | `frontend/app/api/cron/agent-run/route.ts`, registered in `frontend/vercel.json` at `0 7 * * *` |
| Human actions API | `frontend/app/api/agent/jobs/route.ts` (approve / submit / confirm / resolve_flag) |
| Board UI | `frontend/app/dashboard/agent/page.tsx` + `frontend/app/dashboard/agent/[id]/page.tsx`; nav entry "Agent" in the dashboard Compliance dropdown |
| Types | `FilingJob`, `AgentEvent`, `AgentSettings`, `AgentFlag` added to `frontend/lib/supabase.ts` |

The dashboard was **not** restyled — the board matches the existing
dashboard look (slate/blue cards, shadcn components) on purpose.

## Architecture

Three tables (migration 010), tenancy + RLS exactly per the existing
pattern (`company_id` → `companies(id)`; policies scope via
`profiles.company_id`):

- **`filing_jobs`** — one row per (company, filing type, period),
  enforced by a unique constraint. Carries the state machine status,
  the `draft_payload` (JSONB), `flags` (JSONB array of
  `{kind, message, severity, created_at, resolved_at}`), `asks_count`
  / `last_ask_at` for the data-request cadence, `deadline_id` linking
  back to the source obligation, and `confirmation_ref` /
  `submitted_at` / `confirmed_at` for the human submission record.
- **`agent_events`** — append-only activity feed: every state change,
  ask, sync, draft, flag, approval, and confirmation, per job. This is
  what the board's activity feed and the job detail history render.
- **`agent_settings`** — per-company settings. `approval_mode` is the
  only setting in v1: `'all'` (default) or `'flagged_only'`. (No
  company/settings table existed to hang the column on, so the brief's
  fallback — a small keyed table — is what shipped.)

The **runner** (`lib/agent/runner.ts`) is called by the cron with a
service-role client. Per company it generates jobs, then advances open
jobs. All judgment is deterministic: pure functions in `generate.ts`
(deadline → job mapping) and `drafts.ts` (completeness assessment,
draft building, anomaly rules). **No new AI/LLM dependency** — the
draft math comes from the repo's existing engines. Email goes through
`lib/email.ts` and degrades exactly like the leads system: with no
`RESEND_API_KEY`, a send resolves as pending, the ask is **not**
counted, and the run continues.

## The state machine (as implemented)

```
upcoming ──► data_needed ──► drafted / flagged ──► awaiting_approval
   │             │  ▲              (next run)             │
   │             │  └──── data arrives ────┘              ▼
   │             └──► escalated                        approved
   │                    │  (data later arrives ──► drafted/flagged)
   │                                                      │ human submits
   │                                                      ▼
   └──── job opens inside its window              submitted ──► confirmed
                                                     (ref saved)
```

- **Generation.** Jobs derive from `compliance_deadlines` — the
  codebase's canonical obligation source (migration 007, seeded from
  `lib/compliance-deadlines.ts`). Mapping: `ifta→IFTA`, `irp→IRP`,
  `2290→FORM_2290`, `ucr→UCR`, `mcs150→MCS_150`. A job opens when its
  deadline enters the preparation window — **45 days for IFTA**, 60
  days for the annual/biennial types — or is already past due.
  Completed/dismissed deadlines never generate jobs.
- **BOC_3 is the exception:** the deadline seeder deliberately skips
  BOC-3 (one-time), so the runner opens an "initial" BOC_3 job
  (due 30 days out) for any company with no BOC_3 job and no BOC-3
  filing on record — the onboarding case.
- **Periods.** IFTA: `2026-Q1` style, derived from the due date (the
  quarter that ended the month before the due month). Annual and
  biennial filings: the due year (`2026`). BOC_3: `initial`.
- **Assessment.** `upcoming` / `data_needed` / `escalated` jobs are
  assessed every run against what exists:
  - IFTA: `ifta_mileage` rows for the quarter. If none exist and the
    company has an active Samsara integration, the runner first does
    the same fleet-level sync the manual button does
    (`fetchSamsaraIfta`, truck_id null). Samsara supplies **miles
    only** — a quarter with miles but zero fuel gallons is incomplete
    ("fuel purchase records" is the ask), because the engine needs
    fuel to compute MPG.
  - FORM_2290 / UCR: at least one truck on file.
  - IRP: trucks on file **and** a `registration` document in the
    document hub.
  - MCS_150 / BOC_3: USDOT number and business address on the
    company profile.
- **Asks.** Incomplete → `data_needed` + one data-request email
  listing exactly what's missing. Asks are spaced **at least 3 days
  apart**, max **3 asks**; after the third goes unanswered the job
  **escalates** (a human picks it up — it never silently lapses). A
  company with no email on file escalates immediately with the reason
  logged. Escalated jobs are still assessed every run: if the data
  shows up, the job drafts and returns to the normal flow.
- **Drafting.** Complete data → draft built, anomaly checks run,
  status `drafted` (clean) or `flagged`.
- **Promotion.** (2026-12-09: the auto-approve branch was removed; every
  draft now moves to `awaiting_approval` and only the customer approves.)
  On the **next** run, `drafted`/`flagged` jobs move to
  `awaiting_approval` — or straight to `approved` when
  `approval_mode = 'flagged_only'` **and** zero flags are unresolved.
  The one-run beat is deliberate: it gives flags a window to be
  resolved in the UI before the approval ask, and keeps each run's
  transitions easy to audit in the event feed. With the default
  `'all'`, nothing ever reaches `approved` without a human click.
- **Approval → submission → confirmation (human, v1).** In the job
  detail: **Approve** (`awaiting_approval → approved`), then the
  human files in the portal and clicks **Mark submitted** — entering
  the confirmation reference at that moment moves the job straight to
  `confirmed`; submitting without one leaves it `submitted` until the
  reference is recorded (**Record confirmation**). Every action is an
  owner-scoped server call (`POST /api/agent/jobs`, same auth pattern
  as `/api/deadlines`) and writes an `agent_events` row.

## What the draft really is, per filing type

| Type | Draft | Honest scope |
|---|---|---|
| **IFTA** | **Full engine output** — `lib/ifta.ts calculateIftaReturn` over the quarter's `ifta_mileage`: per-jurisdiction miles/gallons/tax, fleet MPG, net balance. Rendered as a table in the job detail. | Real computed return. |
| **UCR** | Data packet **plus computed fee** — `lib/calculators/ucr-calculator.ts` priced from the trucks on file (fee + bracket shown in the UI). | Real computed amount. Fleet size = all trucks on file (v1 simplification). |
| **FORM_2290** | Data packet (carrier + vehicle list, tax year) + checklist. | **No amount computed** — the 2290 tax is per-vehicle by taxable gross weight, which the trucks table does not store. The checklist names exactly what to confirm at filing. |
| **IRP** | Data packet (carrier + vehicles) + the most recent IFTA quarter's rows as distance records + checklist. | **No amount computed** — IRP fees are calculated by the base state from the distance records. |
| **MCS_150** | Data packet (company profile fields) + verify-and-submit checklist. | Verify-and-submit filing; nothing to compute. |
| **BOC_3** | Data packet (company profile) + designation checklist. | Same. |

**Anomaly checks (IFTA, in `drafts.ts`):** total miles moved >25%
vs. the prior quarter (`miles_variance`, medium); a jurisdiction with
miles but no fuel (`miles_no_fuel`, medium, per jurisdiction); a
jurisdiction with miles last quarter and none this quarter
(`jurisdiction_missing`, low). Flags can be resolved in the job
detail (records `resolved_at` + an event); resolving the last open
flag on a `flagged` job returns it to `drafted`.

## v1 boundaries (enforced)

1. **Human approval for every filing.** Default `approval_mode =
   'all'`; the runner never sets `approved` in that mode — only the
   dashboard action does.
2. **Human portal submission.** The agent never touches a government
   portal. Submission and the confirmation reference are recorded by
   the human who filed; `confirmed` is only reachable with a
   reference saved.

## Safety before migration 010

The merge is safe to deploy before the migration runs:
- The **board and job detail render a friendly "Agent setup pending"
  state** when `filing_jobs` doesn't exist (any query error is treated
  as setup-pending and logged), instead of crashing.
- The **cron probes for `filing_jobs`** first and returns a summary
  naming the missing migration instead of throwing.

## Owner's manual steps

1. **Run migration 010** in Supabase (SQL editor):
   `frontend/migrations/010_agent.sql`. Until then the board shows
   "setup pending" and the cron reports the same.
2. **Resend activation gates agent emails** — same activation as the
   lead system (ROUND-ONE-NOTES T9): domain verified + `RESEND_API_KEY`
   in Vercel env. Without it, data requests are logged as
   `data_request_pending` events and asks are not counted, so nothing
   is lost — the moment the key lands, the next run sends for real.
3. **Triggering a run:** the cron is registered in `vercel.json`
   (`0 7 * * *` UTC, before the 08:00/09:00 deadline crons). To run it
   by hand: `GET /api/cron/agent-run` with header
   `Authorization: Bearer <CRON_SECRET>`. The JSON response reports
   jobs created/advanced, drafts, emails sent/pending, escalations.
4. **Watch it work:** dashboard → Compliance → **Agent**. Drafts land
   in `drafted`/`flagged`, promote to `awaiting_approval` on the
   following run, and wait there for your click.

## Switching approval_mode later (REMOVED 2026-12-09)

> Superseded by founder decision D1: the customer approves every filing.
> The runner no longer reads `agent_settings.approval_mode`, so the SQL
> below has no effect. Kept for history only. Do not reintroduce an
> auto-approve path.


Default stays `'all'`. When the agent has a track record and you want
clean drafts to skip the approval queue:

```sql
insert into agent_settings (company_id, approval_mode)
values ('<company-id>', 'flagged_only')
on conflict (company_id) do update set approval_mode = 'flagged_only';
```

Only drafts with **zero unresolved flags** auto-approve; flagged
drafts still wait for a human. Switch back with `'all'`. (Per-company
— your own company can pilot it before any customer does.)

## Deviations from the original build brief (named plainly)

- **Obligation source:** the brief said use the repo's canonical
  source if one exists — it does: `compliance_deadlines`. IRP jobs
  therefore key off the company's IRP deadline row (the template's
  Dec 31 default), **not** a per-truck registration expiry — the
  trucks table has no registration-expiry column to key off. If
  per-state IRP stagger dates matter later, that's a data-model
  addition, not an agent change.
- **Board route:** `/dashboard/agent`, not `/dashboard/filings` —
  that route is the pre-existing manual filings CRUD and was left
  untouched. The nav entry sits next to it in the Compliance dropdown.
- **Settings home:** no company settings table/column existed, so
  `agent_settings` shipped per the brief's fallback.
- **Confirm step:** "Mark submitted" accepts the confirmation
  reference inline and lands the job directly in `confirmed`; a
  separate Record-confirmation action covers submitting first and
  getting the reference later. No standalone Confirm button on an
  already-confirmed job — simpler, same audit trail.
- **Ask cadence:** the brief capped asks at 3; the 3-day spacing
  between asks is an addition (daily emails would burn the carrier
  relationship the product depends on). Escalation lands ~a week
  after the first ask if the data never arrives.

## Build

`cd frontend && npm run build` — **passes** (all routes prerender /
compile, including `/dashboard/agent`, `/dashboard/agent/[id]`,
`/api/cron/agent-run`, `/api/agent/jobs`). Run with the same
placeholder env values documented in ROUND-FOUR-NOTES.md. Nothing was
pushed; merge/deploy and migration 010 are the owner's steps.
