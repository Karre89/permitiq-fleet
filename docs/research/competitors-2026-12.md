# PermitIQ compliance agent: competitor research and plan (December 2026)

Written 2026-12-09. Web research used generic queries only. Every competitor
fact has a source URL. Anything not confirmed on a primary page is marked
UNVERIFIED. Prices are as shown on the cited page on the date above.

## 0. What PermitIQ is today (checked against code at `origin/main` 13e44f0)

- **Obligation source.** `compliance_deadlines` (migration 007), seeded from
  `lib/compliance-deadlines.ts` templates: IFTA (quarterly), IRP, UCR,
  Form 2290, MCS-150, drug and alcohol program. BOC-3 is excluded from seeding.
  The agent runner seeds the set for any company with no deadlines.
- **Agent.** `lib/agent/` is a deterministic state machine over `filing_jobs`
  (migration 010): upcoming -> data_needed -> drafted/flagged ->
  awaiting_approval -> approved -> submitted -> confirmed, plus escalated.
  Daily cron `app/api/cron/agent-run`. Jobs open 30 to 60 days before the due
  date (`OPEN_WINDOW_DAYS`). No LLM is involved. The agent never submits to a
  government portal.
- **Drafts.** IFTA: a full return from `lib/ifta.ts` over `ifta_mileage`, with
  anomaly flags (miles swing >25%, miles without fuel, dropped jurisdiction).
  UCR: data packet plus fee from `lib/calculators/ucr-calculator.ts`. 2290,
  IRP, MCS-150, BOC-3: data packet and checklist, no amount.
- **Data gathering.** Live Samsara mileage sync when connected (miles only, no
  fuel). There is no Motive or Geotab integration in code. FMCSA QCMobile
  lookup exists (`app/api/fmcsa/lookup`) but only for interactive use. The
  agent does not call it.
- **Data asks.** Up to 3 emails, 3 days apart, then escalated. All customer
  email goes through `lib/outbox.ts` (EMAIL_MODE=approve: staff approve each
  draft in `/staff/outbox`). A daily owner digest goes to `staff_members`.
- **Approval.** Customers approve on `/dashboard/agent`. The runner can
  auto-approve when `agent_settings.approval_mode = 'flagged_only'`. No UI sets
  that value, but it conflicts with decision D1 if anyone sets it. Founder
  decision needed (see section 5). Resolved 2026-12-09: the auto-approve path
  was removed; the runner ignores approval_mode.
- **Plans** (`lib/plans.ts`): Starter $15, Managed $79 ($69 at 6+), Full Service
  $119 ($109 at 6+) per truck per month. File-for-Me $99 per filing. New
  Authority Package $449.
- **Not built.** Filing Desk (`docs/specs/filing-desk.md`), so staff cannot
  work jobs across customers. There are no unit tests or test runner before
  this branch.
- **Defects found while checking** (fixed on this branch unless noted):
  1. UCR fee table was wrong. The code used $176 / $353 / $529 / $1,764 /
     $5,295 / $58,950. The published 2026 fees are $46 / $138 / $276 / $963 /
     $4,592 / $44,836 ([plan.ucr.gov](https://plan.ucr.gov/fee-brackets/)).
     The same wrong $176 appeared in the blog, the New Authority page, and the
     checklist PDF.
  2. The UCR calculator showed "Due by December 31, 2027" from October to
     December 2026. The 2027 registration is due Dec 31, 2026.
  3. UCR jobs were labelled with the due year: the Dec 31, 2026 deadline is
     the **2027** registration.
  4. MCS-150: companies seeded before the USDOT rule existed kept a Dec 31
     placeholder date. That date can never be valid, because the schedule only
     uses January to October.
  5. IRP: the Dec 31 placeholder date is unchanged. The real date is the
     cab-card expiration, which is set by the base state.
  6. Not fixed: other calculator figures (2290, IRP, "fines up to $16,000")
     have not been audited against sources (backlog #6).

## 1. Comparison matrix

| Vendor | Target size | Filings covered | Model | Price (as published) | Automation depth | ELD tie-in |
|---|---|---|---|---|---|---|
| J.J. Keller (Vehicle Tax & Licensing; Encompass) | Small fleets "starting at one unit" [1] | IFTA, IRP, HVUT, UCR "& more" [2] | Done-for-you service + software | Quote only [1][2] (UNVERIFIED amount) | DFY filing; Encompass ELD sends state miles to back office [3] | Own ELD (Encompass) [3] |
| Foley | Small fleets to enterprise [4] | DQ files, drug and alcohol program, Clearinghouse, MVR. IFTA/IRP/UCR/MCS-150/BOC-3/2290 not listed on pricing page [4] | Software + services | Not shown [4] | Driver-side compliance, not filings | None stated |
| TruckLogics / ExpressIFTA (Span Enterprises) | 1-24+ trucks [5] | IFTA reports; ExpressTruckTax does 2290 [6] | Software, self-file | $39.95/mo (1-2 trucks), $79.95 (3-7), $199.96 (8-14), $249.95 (15-24); IFTA report $24.95 each [5]; 2290 e-file $19.90 one truck, $49.90 3-24 trucks [6] | Report generation; 2290 e-file to IRS | Imports Motive and Samsara distance and fuel [5][7] |
| DOT Compliance Group | Not stated [8] | UCR, MCS-150, 2290, drug and alcohol [8] | Done-for-you | Not shown [8]. One reviewer reports ~$199 for a free filing (UNVERIFIED) [9] | DFY filing | None stated |
| TruckingOffice | 1-8+ trucks [10] | IFTA reporting inside a TMS [10] | Software | Basic $25 / $55 / $90 per month; Pro $35 / $75 / $130 [10] | Reports; filing UNVERIFIED | None named [10] |
| ProMiles (AFTR / Fuel Tax) | Fleets of any size (UNVERIFIED) | IFTA returns, IRP mileage percentages, mileage-tax returns [11] | Full-service and self-service | $7.50/unit/month full service, per a reseller listing (UNVERIFIED current) [12] | Builds trips from GPS, imports fuel-card data, creates returns [11] | GPS / telematics feeds [11] |
| Rand McNally (Rand ELD) | Small fleets (UNVERIFIED) | IFTA data [13] | ELD feature | UNVERIFIED | State mileage, fuel receipts, quarterly export [13] | Own ELD |
| Motive | All sizes | IFTA data [14] | ELD feature | UNVERIFIED | Auto jurisdiction miles; Motive Card fuel included; "doesn't yet automate IFTA fuel tax filing" [14] | Own ELD |
| Samsara | All sizes | IFTA data [15] | ELD feature | UNVERIFIED | Jurisdiction mileage report; fuel via CSV or WEX/Fleetcor; filing via partners (TruckLogics, Vusion) [15][7] | Own ELD |
| Geotab | All sizes | IFTA data [16] | Telematics feature | UNVERIFIED | Jurisdiction distance reports; the fleet submits the return; partners populate forms [16] | Own telematics |
| FreightPower | Up to 3 trucks base [17] | IFTA, IRP, DQ files, drug and alcohol, BOC-3/authority, insurance renewals [17] | Done-for-you (people in Minnesota) [17] | $149/mo up to 3 trucks, $25/truck from the 4th, $299 setup; first IRP $250; DOT+MC $350 [17] | DFY | None named [17] |
| QuickTruckTax AI | Trucking companies (UNVERIFIED) | Filing prep (UNVERIFIED) | AI software | UNVERIFIED (site 404 on fetch) | "Prepares and validates your filing, and stops before submission" (search snippet, UNVERIFIED) [18] | UNVERIFIED |
| Truck-AI, FleetCompliance.ai | UNVERIFIED | USDOT/UCR/IFTA (Truck-AI); IFTA/HVUT, prelaunch (FleetCompliance.ai) [18] | AI assistant | UNVERIFIED | UNVERIFIED | UNVERIFIED |
| YC companies | None found | No trucking-compliance agent found in the YC directory. Trava (W25) is customs compliance [18] | n/a | n/a | n/a | n/a |

Regulators and context:
- FMCSA: the MCS-150 update is free. FMCSA warns about "confusing or
  misleading solicitations" from third-party filers [19][20]. OOIDA reported a
  $369 invoice for a filing carriers can do for free [21].
- UCR: 2027 registration opened Oct 1, 2026 [22]. Fees rise about 20% for 2027
  (B1 $46 -> $55) [22][23]. States enforce from Jan 1 [24].
- Form 2290: due the last day of the month after first use. A due date on a
  weekend or holiday moves to the next business day [25].

## 2. Gap analysis: what nobody does well for 1-20 truck carriers

1. **The ELD-to-filed-return chain is broken into separate vendors.** ELD
   vendors stop at a report: Motive says outright that it does not file [14],
   and Geotab says the fleet submits [16]. Software vendors stop at a report
   and charge per report [5]. Done-for-you services are people-run and either
   quote-only [1] or priced for 3 trucks [17]. No vendor found offers
   ELD data -> drafted return -> owner approval -> filed -> confirmation at a
   published per-truck price.
2. **Trust is low in this category.** FMCSA and OOIDA warn about filers that
   charge for free filings or pose as the government [19][21]. Review sites
   show the same complaints [9]. Small carriers have no way to tell whether a
   date or fee a vendor quotes is real.
3. **Customers cannot see the reasoning.** No vendor found shows the rule
   behind a due date or fee, or why a return was flagged (UNVERIFIED for
   vendors whose product we could not see).
4. **Re-typing.** None of the services found say they pull FMCSA records
   (authority status, power units, MCS-150 history) to pre-fill and to decide
   which obligations apply (UNVERIFIED: absence of a claim is not proof).
5. **AI entrants are early.** The ones found are prelaunch or stop before
   submission. None show a closed loop with human approval and a
   confirmation reference [18].

## 3. Where PermitIQ can win (tied to code that exists)

- **The closed loop is already modelled.** `filing_jobs` covers data asks,
  draft, customer approval, submitted and confirmed, with escalation. The
  missing piece is the Filing Desk (spec approved). Competitors sell parts of
  this chain.
- **Cited, checkable numbers.** `lib/agent/rules.ts` (this branch) stores a
  citation for every filing type. Every date correction writes an
  `agent_events` line naming the rule. Combined with published pricing, this
  answers the trust gap in section 2.
- **ELD data feeds the draft directly.** Samsara mileage syncs into the IFTA
  engine, and anomaly flags catch errors before the customer approves.
  Adding Motive covers the other large small-fleet ELD.
- **Staff approve every outbound email** (outbox), and the customer approves
  every filing (D1). That is the opposite of the "surprise invoice" filers.
- **Price.** Managed at $79/truck includes filings. FreightPower is $149 for 3
  trucks plus $25 per extra truck [17]. TruckLogics is software only [5].
  Compare per fleet size, not headline price. Do not put this comparison in
  marketing until the founder confirms the numbers.

## 4. How to measure "best agent"

Every new feature must move at least one of these. Each can be computed with
SQL from existing tables unless noted.

| # | Metric | Definition | Target | Source |
|---|---|---|---|---|
| M1 | Deadline coverage | Open deadlines present / obligations that apply to the carrier | 100% | `compliance_deadlines`; "applies" needs FMCSA data (backlog #2) |
| M2 | Due-date accuracy | Share of open deadlines whose date comes from a cited rule or document, not a placeholder | 100% | `compliance_deadlines` checked with `rules.ts` (MCS-150 valid for USDOT; IRP matches cab card) |
| M3 | False-positive jobs | Jobs withdrawn or dismissed without being filed | 0 | `agent_events` where `event_type = 'job_withdrawn'` |
| M4 | Draft accepted as-is | Jobs approved without being sent back for a fresh draft or having a flag resolved | Up over time | `agent_events` (`draft_withdrawn`, flag resolutions) |
| M5 | Data asks per filing | Average `asks_count` when the job reaches drafted | Down over time; 0 is best | `filing_jobs` |
| M6 | Filed on time | Share of jobs `confirmed` with `confirmed_at` on or before `due_date` | 100% | `filing_jobs` |
| M7 | Staff minutes per filing | Time from opening a job on the desk to marking it filed | Down over time | Needs the Filing Desk; not measurable today |

## 5. Ranked backlog

Score = (customer value x metric impact) / (effort x risk). Ranks are judgment
calls, not measured.

| Rank | Item | Metrics | Effort | Risk | Notes |
|---|---|---|---|---|---|
| 1 | **Deadline accuracy v1** (this PR): published UCR fees, UCR registration-year label, MCS-150 placeholder repair for existing companies, IRP date from cab-card expiration, jobs kept in step with corrected deadlines | M2, M3 | S | Low | No schema change. Fixes all 3 known defects plus the UCR fee error |
| 2 | FMCSA QCMobile pull in the agent run: authority status, power units, carrier operation (interstate or not), MCS-150 date if the API returns it | M1, M2, M3, M5 | M | Low | `FMCSA_API_KEY` route already exists. Field names must be confirmed against a live response (third-party docs disagree) |
| 3 | Filing Desk v1 per spec (staff queue, IFTA layout, "filed" email through the outbox) | M6, M7 | L | Medium | Spec gates: Resend live, real agent runs, one Managed customer |
| 4 | Weekend and holiday rollover for due dates | M2 | S | Low | IRS rule confirmed for 2290 [25]. IFTA and IRP rules vary by jurisdiction (UNVERIFIED) |
| 5 | Fuel-card import (WEX/Fleetcor CSV) into `ifta_mileage` | M5 | M | Low | Missing fuel is the most likely IFTA data ask. Samsara gives miles only |
| 6 | Number audit: 2290 calculator, IRP calculator, IFTA rate table, "fines up to $16,000" claim | M2 (trust) | S | Low | Same class of error as the UCR table |
| 7 | Motive ELD integration (mileage + Motive Card fuel) | M5 | M | Medium | Samsara-only today |
| 8 | Form 2290 per-vehicle taxable gross weight + first-use month, so the tax is computed | M4, M5 | M | Medium | Needs a `trucks` column (migration) |
| 9 | Motus supporting-company access tracking (spec 6.1) | M6, M7 | S | Low | Needs a migration; blocks MCS-150 DFY |
| 10 | Metrics view for M1-M6 (SQL views + staff page) | All | S | Low | Lets the founder track this plan |

Founder decisions surfaced by this work:
- `approval_mode = 'flagged_only'` auto-approves drafts. Under D1, should this
  mode be removed?
- File-for-Me lists "MCS-150 update $99". FMCSA filing is free [19], and the
  category has a scam reputation [21]. The page should say plainly that the
  $99 is a service fee and that the carrier can file free with FMCSA.

## Sources

1. https://www.jjkeller.com/shop/Product/Small-Fleet-Compliance-Services and https://www.jjkeller.com/infoform_10151_-1_10551_56622
2. https://www.jjkeller.com/shop/Product/Vehicle-Tax-Licensing-Service
3. https://eld.kellerencompass.com/elds/ifta-reporting
4. https://www.foley.io/pricing
5. https://www.trucklogics.com/pricing
6. https://www.expresstrucktax.com/pricing/
7. https://kb.samsara.com/hc/en-us/articles/18111128042125-Integrate-with-TruckLogics
8. https://dotcompliancegroup.com/
9. https://www.trustpilot.com/review/www.dotcompliancegroup.com?page=5
10. https://www.truckingoffice.com/pricing
11. https://promiles.com/aftr/
12. https://fleetmanagement.trimble.com/product-p/subvas-colon--fuel-tax-promiles.htm
13. https://fleet.randmcnally.com/solutions/eld-and-compliance/
14. https://gomotive.com/products/fleet-compliance/ifta-fuel-tax-reporting/
15. https://kb.samsara.com/hc/articles/360046354291
16. https://www.geotab.com/blog/ifta-reporting-eld-mandate/
17. https://freightpower.ai/
18. https://quicktrucktax.com/ (404 on fetch), https://truck-ai.com/, https://fleetcompliance.ai/, https://www.ycombinator.com/companies/trava
19. https://www.fmcsa.dot.gov/BiennialUpdate
20. https://ttnews.com/articles/fmcsa-beware-companies-posing-government-agencies
21. https://landline.media/magazine/truck-drivers-target-of-yet-another-scam/
22. https://plan.ucr.gov/ and https://plan.ucr.gov/fee-brackets/
23. https://www.jjkeller.com/news/article/Don-t-get-spooked-UCR-fees-increasing-by-20-percent_id-30178ca3-eaa5-4818-80c7-5df7736a4709
24. https://plan.ucr.gov/ucr-dispatch-january-2026/
25. https://www.irs.gov/businesses/small-businesses-self-employed/when-form-2290-taxes-are-due
26. 49 CFR 390.19T(b)(2)-(3), MCS-150 schedule: https://www.law.cornell.edu/cfr/text/49/390.19T
