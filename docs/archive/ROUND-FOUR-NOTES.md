# Round Four — Operator-Grade Redesign (2026-12-01)

Branch: `muse/round-four-design` (from `muse/round-one-fixes`, the content
merged to GitHub main as PR #1). Local commits only — not pushed.

The owner approved the design mock (Space `permitiq-homepage-operator-grade-mock`)
and said "switch it out." This round applies that design system to the four
marketing pages. **No copy, prices, or claims were changed** — `lib/plans.ts`
is untouched, and every headline, paragraph, guarantee, and fee statement is
carried over verbatim from the previous pages.

## Design system (now in code)

- Tokens added to `frontend/tailwind.config.ts`:
  - `night.base #0B0F14`, `night.panel #11161D`, `night.line #232B36`,
    `night.ink #E8ECF1`, `night.mute #9AA7B4`
  - `brand #FF6A00`, `brand.hover #FF7D1F` — the single accent. All
    violet/purple and blue accents were removed from the four pages
    (buttons, badges, sliders, icons, links, check marks).
  - `font-display` = Archivo, `font-sans` = Inter.
- `frontend/app/layout.tsx`: Archivo (600–900) loaded via `next/font/google`
  alongside Inter, both as CSS variables. Body font remains Inter, so the
  dashboard/auth app is visually unchanged; Archivo only applies where a
  marketing page uses `font-display`. `themeColor` metadata changed
  `#3b82f6` → `#0B0F14`.
- `frontend/app/globals.css`: added `.hazard-stripes` utility — the one
  decorative pattern in the system, rendered once above the footer.
- Corners are 6px (`rounded-md`) on the restyled pages; layout uses open
  hairline-divided columns instead of cards where the mock does. No
  decorative gradients or glows remain on the four pages (the pricing
  page's blue/indigo page gradient and gradient buttons are gone).

## Shared chrome — new file `frontend/components/site-chrome.tsx`

`SiteHeader` + `SiteFooter`, now used by all four pages so they read as one
site:

- Header: dark, orange Truck logo lockup, nav = Features, How It Works,
  Pricing, New Authority, Integrations, Blog; Log in + orange Try Free.
  - The homepage previously also linked "Free Calculator" and "FAQ" —
    dropped because those homepage sections were removed (see below);
    keeping them would have left dead anchors.
  - The pricing page previously had its own header (Shield logo,
    "PermitIQ Fleet", Sign in / Start Free Trial) — replaced with the
    shared header for consistency; its buttons now read Log in / Try Free
    like the other three pages.
- Footer: the homepage's rich five-column footer (the superset of every
  page's footer links), restyled dark, with the hazard stripe on top.
  The simpler one-line footers on /pricing, /new-authority, and
  /integrations were replaced by it.

## Homepage (`frontend/app/page.tsx`) — restructured to the mock's 6 sections

1. **Photo hero** — full-bleed `/images/hero.jpg` under a solid charcoal
   scrim; deadline pill (orange dot), headline, sub, CTAs, and the
   free-first-truck microline, all verbatim.
2. **Proof strip** — 7+ filing types · 48 states · 30/14/7/1 deadline
   alerts · $0 to start. This is the facts strip that used to sit inside
   the founder section, moved up and shown **once**.
3. **What We Handle** — "More Than Just IFTA" with the three real feature
   columns (IFTA Tax Filing / Permit & Registration / Compliance
   Dashboard), hairline-divided, no cards.
4. **How It Works** — the four steps verbatim (step 4 carries the
   File-For-Me $99 line), plus a **guarantee band** using the /pricing
   guarantee wording verbatim ("Our filing guarantee" — error → we cover
   penalties and interest, correct the filing free; tax stays yours).
5. **Founder** — Kayse Arré's four paragraphs and the earn-reviews note
   verbatim, Get in Touch block, plus `/images/founder-band.jpg`.
6. **Pricing teaser + closing CTA** — plan name/tagline/price from
   `lib/plans.ts` with Start free trial CTAs, the trial footnote verbatim,
   a "See pricing" link to the full page, then the existing closing CTA
   copy verbatim.

Removed from the homepage, per the approved mock's section diet:
- The dashboard mockup in the hero (replaced by the photo hero).
- The stats bar (7+ / 48 / $0 setup fee / 24hr average filing time) — a
  duplicate of the proof strip; the $0-setup and 24hr stats are dropped
  with it.
- "The Problem" section (Spreadsheets Don't Track State Lines).
- "The PermitIQ Solution" section (You Drive. We Count. + sample IFTA
  report card).
- The fake/static IFTA calculator mock section (audit P1 item — it was
  decorative divs, not a working calculator).
- The FAQ section. Its guarantee answer survives verbatim in the new
  guarantee band; the remaining answers duplicate /pricing's FAQ.
- The full pricing section with complete feature lists (teaser only now;
  full lists live on /pricing, unchanged).

## Pricing (`frontend/app/pricing/page.tsx`) — restyle only

All content and functionality preserved: the fleet-size calculator works
exactly as before (same state, same math — slider restyled with an orange
accent on a hairline track), tier cards from `lib/plans.ts`, New Authority
Package block, File-For-Me menu block, free-offer explainer, fee-clarity
block, guarantee section, agent true-cost callout, "Every plan includes,"
and all nine FAQ cards — every word verbatim. Presentation changes: dark
panels with hairline borders instead of white cards/shadows, one orange
scheme for all three tiers (popular = orange border + badge + button),
check marks orange instead of green, the agent-cost figure set in muted
ink and the Managed figure in orange (was red/green), footer CTA band is
now a charcoal panel with an orange button.

## New authority (`frontend/app/new-authority/page.tsx`) — restyle only

All content preserved verbatim: deadline table, how-it-works steps, plan
recommendation cards, $449 package recommendation and comparison copy,
trust block, all seven FAQs, final CTA. The checklist lead-capture form is
unchanged in behavior — `ChecklistCaptureBox source="new-authority"`
still posts to `/api/leads` with the same source tag. The page's local
header/footer copies were replaced by the shared chrome. The hero's
gradient + road-line pattern was replaced with solid charcoal (the design
system allows no decorative gradients).

## Integrations (`frontend/app/integrations/page.tsx`) — light restyle

Content unchanged; colors/fonts aligned (dark panels, orange icon chips,
shared header/footer).

## Lead capture (`frontend/components/lead-capture.tsx`) — restyle only

Both `ChecklistCaptureBox` and `ChecklistCaptureInline` restyled to the
dark system (panel background, orange icon/button, dark input with orange
focus ring). Form logic, `/api/leads` payload, and source tags untouched.
Note: the inline variant also appears in blog post footers, so blog pages
now show the dark capture box — the blog itself was not redesigned.

## Photos — license-clean (Pexels License: free commercial use, no attribution required), served from the Pexels CDN

The mock's editorial images (ttnews.com, christielawoffice.com) were NOT
used. The two Pexels replacements below were originally downloaded into
`frontend/public/images/` and verified as real JPEGs (`file` output +
visual check); they are now **served directly from the Pexels CDN**
(`images.pexels.com`, allowed via `images.remotePatterns` in
`frontend/next.config.js`) and the local files were removed.

**Why CDN instead of `public/`:** the GitHub connector's snapshot push is
text-only and rejects binary files ("not UTF-8"), so the JPEGs cannot ship
as local files through that push. Serving the same photos from the Pexels
CDN keeps the identical images and the same Pexels License — only the
delivery path changes.

| Slot | Photo | Pexels photo page | CDN URL used in code |
| --- | --- | --- | --- |
| Hero (was `hero.jpg`, 1920×1440) | Semi truck on a mountain highway at twilight, headlights and marker lights on — Sergei Skrynnik | https://www.pexels.com/photo/photo-of-a-truck-with-white-lights-11053643/ | https://images.pexels.com/photos/11053643/pexels-photo-11053643.jpeg?auto=compress&w=1920 |
| Founder band (was `founder-band.jpg`, 1600×1068) | Three semi trucks on a highway at golden hour — Quintin Gellar | https://www.pexels.com/photo/white-volvo-semi-truck-on-side-of-road-2199293/ | https://images.pexels.com/photos/2199293/pexels-photo-2199293.jpeg?auto=compress&w=1600 |

License for both: Pexels License — https://www.pexels.com/license/
(free to use, including commercially; attribution not required).
A Coca-Cola Christmas convoy photo was auditioned for the founder band
and rejected (third-party branding).

## Build

`cd frontend && npm run build` — **passes** (all routes prerender,
including `/`, `/pricing`, `/new-authority`, `/integrations`). Run with
placeholder env values only (no real secrets):

```
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder-anon-key
SUPABASE_SERVICE_ROLE_KEY=placeholder-service-role
STRIPE_SECRET_KEY=sk_test_placeholder
STRIPE_WEBHOOK_SECRET=whsec_placeholder
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_placeholder
STRIPE_PRICE_STARTER_MONTHLY=price_placeholder
STRIPE_PRICE_STARTER_YEARLY=price_placeholder
STRIPE_PRICE_MANAGED_MONTHLY=price_placeholder
STRIPE_PRICE_MANAGED_YEARLY=price_placeholder
STRIPE_PRICE_FULL_SERVICE_MONTHLY=price_placeholder
STRIPE_PRICE_FULL_SERVICE_YEARLY=price_placeholder
STRIPE_PRICE_FILE_FOR_ME=price_placeholder
FMCSA_API_KEY=placeholder
EIA_API_KEY=placeholder
ANTHROPIC_API_KEY=sk-ant-placeholder
NEXT_PUBLIC_APP_URL=http://localhost:3000
RESEND_API_KEY=re_placeholder
CRON_SECRET=placeholder
```

## Not touched

Dashboard, auth pages, API routes, Stripe/Supabase code, blog design,
`lib/plans.ts`, and all pricing/guarantee/fee copy. Nothing was pushed;
merge and deploy remain the owner's call, behind the same Stripe
price-ID gate noted in ROUND-ONE-NOTES.md.
