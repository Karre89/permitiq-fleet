# Filing Desk: spec (v1)

Status: proposed, not started. Written 2026-12-08.
Build after: the compliance agent has completed real runs with customer data
(see "When to build" below).

## 1. Problem

The compliance agent (Round 5, `lib/agent/`) prepares filings up to the point
of submission: it opens jobs from `compliance_deadlines`, gathers data, builds
drafts, flags anomalies, and waits for a human to approve, submit in the
government portal, and record the confirmation.

Every screen that shows those jobs is customer-facing and scoped to one
company:

- `/dashboard/agent` (board) and `/dashboard/agent/[id]` (job detail) read
  `filing_jobs` through RLS, so a user only sees their own company.
- `POST /api/agent/jobs` (approve / submit / confirm / resolve_flag) resolves
  the caller's `profiles.company_id` and only acts on jobs for that company.

For the Managed ($79) and Full Service ($119) tiers, PermitIQ staff file on
the customer's behalf. Staff currently have no way to see or work jobs across
customers without logging in as each customer, which they must not do.

## 2. Goal

One internal screen where PermitIQ staff see every customer's filing jobs in
deadline order and can work each one to completion: review, file in the
portal with minimal re-typing, record the confirmation, and notify the
customer.

Success looks like:

- A staff member can clear a day's ready filings from one queue without
  switching accounts.
- No job that is ready to file passes its due date unnoticed.
- The customer is told, automatically, when their filing is done, with the
  confirmation reference.

## 3. Non-goals (v1)

- No automated submission to any government portal. A human submits. This
  keeps the v1 boundary enforced in the agent today.
- No payment of government fees or taxes by the system. Staff pay in the
  portal as today.
- No customer-facing changes beyond the "filed" email (section 7).
- No AI browser agent. Section 10 notes how one could plug in later.

## 4. Users and access

**Staff**: a small, explicitly listed set of PermitIQ accounts. Not derived
from `profiles.role` (that column means admin of a customer company).

Data model:

```sql
CREATE TABLE public.staff_members (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT now(),
  added_by TEXT
);
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;
-- No policies: only the service role reads or writes this table.
```

Rows are added by hand in the Supabase SQL editor. There is no UI for
granting staff access in v1.

Access rules:

- The desk pages and APIs live under `/staff/...` and `/api/staff/...`.
- Every staff API route: verify the caller's session, then check
  `staff_members` using the service-role client. Not staff → 404 (do not
  reveal the route exists).
- Cross-company reads and writes happen only in these server routes with the
  service-role client. **Do not add staff exceptions to RLS policies.** The
  customer-side lockdown (migration 011) stays as is.
- The staff pages also check on load and redirect non-staff to `/dashboard`.
  This is convenience only; the API check is the real gate.

## 5. Screens

### 5.1 Queue: `/staff/desk`

One table across all companies.

| Column | Source |
|---|---|
| Due | `filing_jobs.due_date`, with days-left badge (red past due, amber within 7 days) |
| Customer | `companies.name`, plus USDOT |
| Plan | `companies.subscription_tier` |
| Filing | `filing_type` + `period` (e.g. "IFTA 2026-Q4") |
| Status | `filing_jobs.status`, plus a count of unresolved flags |
| Action | Open |

Default view: jobs in `awaiting_approval`, `approved`, `flagged` or
`submitted`, sorted by due date ascending.

Filters (tabs): Ready to file (`approved`) · Needs review (`awaiting_approval`,
`flagged`) · Waiting on customer (`data_needed`, `escalated`) · Submitted, no
confirmation (`submitted`) · All open.

Summary line at the top: counts per tab, and the number due within 7 days.

Only show companies on tiers where PermitIQ files (Managed, Full Service), plus
any job a customer explicitly requested via File-for-Me. Starter-tier jobs are
the customer's own to file. See open decision D2.

### 5.2 Filing page: `/staff/desk/[jobId]`

Laid out in the order someone files, top to bottom:

1. **Header.** Customer, USDOT, filing, period, due date, status, flags.
2. **Before you file.** Unresolved flags with a Resolve button (reuses
   `resolve_flag` logic), and the filing's checklist from
   `CHECKLISTS` in `lib/agent/drafts.ts`.
3. **Portal.** A link to the correct portal for this filing and, for IFTA and
   IRP, the customer's base state. Portal URLs live in one config file
   (`lib/agent/portals.ts`), keyed by filing type and state.
4. **Fields, in portal order.** Each field shows label, value, and a copy
   button. Values come from `draft_payload`. Field order and labels come
   from a per-filing layout (section 6).
5. **Downloads.** Pre-filled form PDF where one exists (section 6), and the
   draft as a PDF summary for the customer's records.
6. **Record the filing.** Confirmation reference input, amount paid (optional,
   for the record), and a "Mark filed" button. Saving moves the job to
   `confirmed` (or `submitted` if no reference yet), writes an
   `agent_events` row, and triggers the customer email (section 7).
7. **History.** The job's `agent_events` feed.

Approval: per D1, staff never approve. A job still in `awaiting_approval`
shows "waiting on customer approval" and no filing controls.

## 6. Per-filing layouts

A layout maps a draft to the fields a person enters, in portal order. One
file per filing type under `lib/agent/layouts/`, each exporting:

```ts
type FilingLayout = {
  filingType: FilingJobType;
  portal: (job, company) => { label: string; url: string };
  sections: { title: string; fields: { label: string; value: (draft, company) => string }[] }[];
  pdf?: (draft, company) => Promise<Uint8Array>; // optional pre-filled form
};
```

v1 scope, in order:

1. **IFTA**: per-jurisdiction rows (miles, taxable gallons, tax due/credit)
   from `draft_payload.return`, plus totals. No pre-filled PDF (each state's
   form differs); the per-state rows are the copy-paste source.
2. **MCS-150**: company and fleet fields from the data packet, in the order
   FMCSA's Motus system asks for them. No PDF: Motus is the filing route
   (see D4). Portal link: motus.dot.gov. Staff file from PermitIQ's own
   Motus supporting-company account, so the filing page must show whether
   this customer has granted PermitIQ access in Motus (section 6.1).

Later, as volume shows up: UCR (fee bracket is already computed), Form 2290,
IRP, BOC-3. A filing without a layout shows the raw data packet and checklist
(today's job page view), so the desk works for every type from day one.

The layout field lists must be checked against the live portal or form by a
person before shipping. Do not infer field order from memory.

### 6.1 Portal access without customer passwords

PermitIQ must never store customer government-portal passwords. Where a
portal supports delegated access, use it:

- **FMCSA Motus (MCS-150, and other FMCSA registration updates):** PermitIQ
  registers once as a *supporting company* in Motus. Each customer's Company
  Official (owner or employee, signed in with their own Login.gov account)
  invites PermitIQ to their USDOT record. Staff then file with their own
  Login.gov accounts under PermitIQ's supporting-company access.
- Track per customer: `motus_access` = `not_requested` | `requested` |
  `granted`, with the date. The filing page shows a blocker ("Customer has
  not granted PermitIQ Motus access") with copyable instructions to send the
  customer, instead of the fields, until it is `granted`.
- Onboarding for Managed / Full Service customers should include the Motus
  invite step. Warn customers that FMCSA does not request "carrier access
  codes" by email (known phishing pattern).

Other portals (state IFTA/IRP, UCR) need the same check per portal before
their layouts are built: delegated or agent access if offered, otherwise the
customer's existing arrangement, never stored passwords.

## 7. Customer "filed" email

On "Mark filed" with a confirmation reference:

- To: the company email (`companies.email`), falling back to the admin
  profile's email.
- Content: filing, period, date filed, confirmation reference, amount paid if
  recorded, and a link to the job in their dashboard.
- Sent through `lib/email.ts` (Resend). Requires `RESEND_API_KEY` and
  `RESEND_FROM_EMAIL`. Without them, record the send as pending in
  `agent_events` and do not block the job update (same behavior as the
  agent's data-request emails).

## 8. API

All under `/api/staff/`, all gated by the staff check in section 4.

| Method + path | Does |
|---|---|
| `GET /api/staff/jobs?tab=` | Queue rows joined with company name, USDOT, tier |
| `GET /api/staff/jobs/[id]` | Job, company, trucks, events, layout-rendered fields |
| `POST /api/staff/jobs/[id]` | `{ action: "resolve_flag" \| "mark_filed", ... }` (no approve, per D1) |
| `GET /api/staff/jobs/[id]/pdf` | Pre-filled form or summary PDF |

Implementation notes:

- Factor the state-transition logic out of `app/api/agent/jobs/route.ts` into
  shared functions (`lib/agent/actions.ts`) so the customer route and the
  staff route apply identical rules. The customer route keeps its
  company-scoped lookup; the staff route looks up by job ID only.
- Every staff action writes an `agent_events` row naming the staff user, so
  the customer's history shows who filed it.

## 9. Testing

- Unit: each layout against a fixture draft (fields present, order stable,
  no `undefined` values).
- API: non-staff caller gets 404 on every `/api/staff/*` route; staff caller
  can act on a job from any company; customer routes are unchanged.
- RLS regression: re-run the anon and member checks used to verify migration
  011 (anon sees 0 rows; a member sees only their company).
- Manual: one end-to-end filing on a test company: queue → filing page →
  mark filed → event logged → email sent (or pending without Resend).

## 10. Later: AI-assisted portal entry

The layout definitions (section 6) are the contract a browser agent would
use: open `portal.url`, fill `sections[].fields[]` in order, stop on the
portal's final review page. A human checks the screen, handles 2FA and
payment, and submits. Do not build this until the manual desk has been used
for real filings and the target portal's terms of use have been checked.

## 11. Decisions

- **D1. Who approves for Managed / Full Service? DECIDED 2026-12-08: the
  customer approves, for every filing type.** Staff cannot approve on a
  customer's behalf. The desk shows `awaiting_approval` jobs as "waiting on
  customer approval" with no approve button; staff file only `approved`
  jobs. (Section 5.2's approval note resolves to this.)
- **D2. Which customers appear on the desk? DECIDED 2026-12-08:** Managed,
  Full Service, and any File-for-Me purchase. Starter-tier jobs stay
  customer-only.
- **D3. Who are the first staff members?** OPEN. Needed to seed
  `staff_members`: the PermitIQ login emails of the people who will file.
- **D4. MCS-150 route. RESOLVED 2026-12-08 (research, re-check before
  build):** file through FMCSA Motus (motus.dot.gov), which opened to all
  registrants in May 2026 and replaced the FMCSA Portal for registration
  updates. Filing is free. A current-version paper MCS-150 reportedly
  remains a slower fallback; expired form versions are rejected. Third
  parties file through a Motus *supporting company* account that the
  carrier's Company Official invites (section 6.1). FMCSA has temporarily
  suspended biennial-update enforcement during the transition; do not rely
  on that in customer messaging. Sources: FMCSA supporting-company fact
  sheet and registration guide (fmcsa.dot.gov), FMCSA FAQ on incomplete
  MCS-150 forms; several 2026 compliance-vendor guides disagree on details,
  so confirm against motus.dot.gov when building.

## 12. When to build

After:

1. Resend is configured, so the agent can request missing data.
2. The agent has completed real daily runs and produced jobs in
   `awaiting_approval` or `approved` for real customers.
3. At least one Managed or Full Service customer exists.

Build IFTA first, then whichever filing type shows up most in the queue.

## 13. Size

Roughly a few days for v1 (staff gate, queue, filing page, IFTA layout,
filed email, tests), delivered as one reviewed PR. MCS-150 and later layouts
are small follow-ups each.
