# Round Six — QA fixes (2026-12-04)

Branch: `muse/round-six-qa-fixes`. Source: public-surface QA audit
`site-qa-2026-12-04.md` (goal files). Fixes B1, M1, M2, M3, M6, m1, m2,
m4, and the Terms rewrites (M4/M5). Items m3 (/contact mailbox) and the
/comparison-callout $948 figure were out of scope for this round.

## B1 — /test-supabase neutralized (BLOCKER)
- `frontend/app/test-supabase/page.tsx` no longer renders the Supabase
  connection test (which displayed the project URL and API key
  material). It now renders `notFound()` — the route 404s.
- The snapshot-push flow cannot delete files, so the route still
  exists as a stub. OWNER ACTIONS still required:
  1. Delete the `/test-supabase` route outright on GitHub with a
     delete-capable flow.
  2. In Supabase, confirm the scope of the key the page displayed
     (anon vs service-role), confirm RLS is enforced on every table,
     and rotate the key if there is any doubt.

## M1 — /pricing 6+ math
- Fleet-size calculator and tier-card "N trucks = $X/mo" lines now
  apply the 6+ per-truck rate at ≥6 trucks (10 trucks: Managed
  $690/mo, Full Service $1,090/mo).
- Tier-card annual lines now include the 6+ annual figure
  ($690 / $1,090 per truck/year), matching the page FAQ.

## M2 — guarantee cap published
- /pricing guarantee block and the "What if PermitIQ makes a filing
  error?" FAQ now state coverage is capped at the amount paid for
  that filing.

## M3 — homepage lead capture
- `ChecklistCaptureBox` (source="homepage") added to the homepage in
  a slim band between the founder section and the pricing teaser.
  The round-4 six-section structure is unchanged.

## M6 — blog alert windows
- /blog/ifta-late-filing-penalties now states the shipped alert
  windows: 30, 14, 7, and 1 day (was "30 days, 14 days, and 3 days").

## m1 — homepage card links
- Feature-card "Learn more" links retargeted from /register:
  IFTA → /blog/how-to-file-ifta-2026; permits →
  /blog/trucking-permits-licenses-guide; compliance → /integrations.

## m2 — /new-authority 6+ rates
- Managed and Full Service tier cards now show the 6+ rates
  ($69 / $109 per truck/mo).

## m4 — /login title
- New `app/(auth)/login/layout.tsx` gives /login its own title:
  "Log In — PermitIQ Fleet" (mirrors the register layout pattern).

## M4/M5 — Terms aligned with the published guarantee
- §4: the blanket exclusion of fines/citations is removed, and a
  notwithstanding carve-out states that nothing in §4 limits the §5
  filing guarantee.
- §5: rewritten — filing services are performed by PermitIQ itself
  (prepares and submits on the carrier's behalf, under their DOT
  number and agency accounts); the "performed by third-party
  compliance agencies / we do not guarantee" framing is gone. The
  own-error penalty coverage stands, capped at the amount paid for
  that filing. Government fees pass through at cost.
- §7: trials no longer auto-convert — a trial ends, the user is
  prompted to enter payment information, and no charge is made
  without a payment method on file. Matches site copy.
- "Last updated" bumped to December 4, 2026. All other Terms
  sections are unchanged.
