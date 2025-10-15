# PermitIQ Fleet — Product Requirements Document (PRD)

**Version:** 2.0
**Last Updated:** October 6, 2025
**Status:** Sprint 0 Complete → Sprint 1 In Progress

---

## Executive Summary

**PermitIQ Fleet** is a trucking compliance automation platform that eliminates manual IFTA/IRP/permit filings, prevents regulatory violations, and centralizes fleet documentation. We're transitioning from a "permit tracking tool" to a full **Compliance & Safety Operating System** for trucking fleets.

**Vision:** Every trucking company stays 100% compliant, 100% of the time — without hiring a compliance department.

---

## Problem Statement

### Pain Points
1. **Manual IFTA Quarterly Filings** — Hours of spreadsheet work, prone to errors
2. **Missed Deadlines** → $500–$10,000 fines + potential shutdowns
3. **Scattered Documents** — Driver files, truck registrations, insurance certs stored across emails/folders
4. **Constant Regulatory Changes** — Rules update monthly, fleets can't keep up
5. **Limited Visibility** — Owners don't know compliance status until audits

### Market Gap
- **TruckingOffice, Axon**: Basic tracking, no automation
- **J.J. Keller**: Expensive ($2K+/year), legacy UI
- **ELD Providers** (Samsara, Geotab): Collect data but don't file permits
- **Nobody**: Combines automation + AI + done-for-you filing service

---

## Target Users

### Primary
- **Small-to-Mid Fleets** (3–50 trucks)
- **Compliance Managers** (1-person departments)
- **Owner-Operators** (self-managing)

### Secondary
- **Filing Agents/Consultants** (managing multiple clients)
- **Growing Fleets** (scaling from 10 → 50 trucks)

### User Personas
1. **Maria** — Compliance Manager, 15-truck fleet, drowning in IFTA spreadsheets
2. **Jake** — Owner-operator, 3 trucks, doesn't understand IRP deadlines
3. **Sarah** — Filing consultant, manages 20 clients, needs multi-tenant access

---

## Core Objectives

### Phase 1 (MVP) — Compliance Automation
1. ✅ Automate IFTA/IRP/permit deadline tracking
2. 🚧 Integrate with ELD providers (Samsara, Geotab, Motive)
3. ✅ Centralize truck/company documents with audit trails
4. 🆕 Add driver qualification file (DQF Lite)
5. 🆕 Launch driver mobile wallet (offline doc access)

### Phase 2 — Intelligence Layer
1. 🆕 Regulatory rules engine (auto-updates from FMCSA/IFTA)
2. 🆕 AI-powered filing validation (Claude agent)
3. 🆕 Predictive alerts (90-day compliance forecast)
4. 🆕 Geo-alerts (state boundary crossings)

### Phase 3 — Full Operating System
1. 🆕 Maintenance compliance (DVIR, inspections)
2. 🆕 Driver safety scores + Clearinghouse integration
3. 🆕 Open API + QuickBooks sync
4. 🆕 White-label for filing agents

---

## Feature Requirements

### MVP Scope (Next 90 Days)

#### 1. IFTA Automation
**User Story:** *As a compliance manager, I want to import ELD data and auto-generate IFTA reports, so I don't spend 8 hours per quarter on spreadsheets.*

**Requirements:**
- CSV import from Samsara, Geotab, Motive
- Validate total miles + fuel gallons
- Generate state-by-state breakdown
- Flag errors (negative miles, missing jurisdictions)
- Export to IFTA-approved format

**Acceptance Criteria:**
- Upload CSV → see validated report in < 30 seconds
- 95%+ accuracy vs manual calculations
- Error messages explain how to fix issues

---

#### 2. Filing Timeline (30-Day Countdown)
**User Story:** *As an owner, I want to see upcoming deadlines at a glance, so I never miss a filing.*

**Requirements:**
- Dashboard widget showing next 5 deadlines
- Color-coded urgency (green > 30 days, yellow 7–30, red < 7)
- "File Now" CTA buttons
- Email/SMS alerts at 30/14/7/3/1 day intervals

**Acceptance Criteria:**
- All filings sorted by expiration date
- Alerts sent on schedule (verified via logs)
- Mobile-responsive timeline

---

#### 3. Document Management Hub
**User Story:** *As a fleet manager, I want all truck/driver docs in one place, so I'm audit-ready in 5 minutes.*

**Requirements:**
- Upload PDFs/images (insurance, registration, medical cards)
- Auto-OCR to extract expiration dates
- Tag by truck VIN or driver name
- Version history (see previous certs)
- Expiration reminders

**Acceptance Criteria:**
- Search by VIN/driver name → instant results
- 30-day expiration warnings
- Downloadable audit package (ZIP all docs)

---

#### 4. Driver Qualification File (DQF Lite)
**User Story:** *As a safety manager, I want to track driver licenses and medical cards, so I never let an expired driver on the road.*

**Requirements:**
- Driver profile (name, license #, hire date)
- Upload: CDL, medical card, MVR, clearinghouse consent
- Expiration tracking for license + med card
- Alert 60/30/14 days before expiry
- Compliance checklist (FMCSA 391 requirements)

**Acceptance Criteria:**
- Driver dashboard shows % complete
- Red badge if any doc expired
- Generate missing-docs report

---

#### 5. Driver Mobile Wallet (PWA)
**User Story:** *As a driver, I want offline access to my docs, so I can show proof during roadside inspections.*

**Requirements:**
- Progressive Web App (installable)
- Offline-first architecture (service workers)
- QR code share link for documents
- Push notifications for expirations
- Read-only access (no edits)

**Acceptance Criteria:**
- Works without internet (cached docs)
- QR scan → inspector sees PDF
- < 5 MB app size

---

#### 6. Done-for-You Filing Service (Pro Tier)
**User Story:** *As a small fleet owner, I want experts to file permits for me, so I focus on driving, not paperwork.*

**Requirements:**
- Backoffice queue for filing agents
- Review submitted data → file with state agencies
- Upload confirmation + receipts
- Mark filing as "completed" with proof
- Charge premium tier ($99/filing)

**Acceptance Criteria:**
- Agent completes filing within 48 hours
- Receipt uploaded with state confirmation #
- Customer notified via email

---

### Future Scope (Post-MVP)

#### 7. Regulatory Rules Engine
**User Story:** *As a compliance officer, I want automatic updates when FMCSA rules change, so I don't miss new requirements.*

**Requirements:**
- Nightly scraper for FMCSA/IFTA/IRP websites
- Diff checker (what changed since last version)
- Push notifications for rule updates
- In-app changelog with impact analysis

---

#### 8. Maintenance Compliance (DVIR)
**User Story:** *As a fleet manager, I want to track vehicle inspections and repairs, so I pass DOT audits.*

**Requirements:**
- Daily Vehicle Inspection Reports (DVIR)
- Defect tracking + repair verification
- Maintenance schedule reminders (oil, brakes, tires)
- Link repairs to truck VIN

---

#### 9. Open API + Integrations
**User Story:** *As a fleet using QuickBooks, I want permit fees auto-synced, so my bookkeeping is accurate.*

**Requirements:**
- REST API for filings, trucks, drivers
- Webhooks (filing completed, document expiring)
- QuickBooks sync (expenses, invoices)
- Zapier integration

---

## Success Metrics

### Product KPIs
- **Time Saved:** 8 hours/quarter → 30 minutes (93% reduction)
- **Filing Accuracy:** 95%+ vs manual
- **Missed Deadlines:** < 2% of filings (industry avg: 15%)
- **Document Retrieval:** < 10 seconds (vs 30+ min)

### Business KPIs
- **Activation Rate:** 70% of signups complete first filing within 7 days
- **Retention:** 85%+ monthly retention (industry: 60%)
- **NPS:** > 50 (compliance software avg: 20–30)
- **ARPU:** $150/month (Basic $49, Pro $99, Enterprise $299)

---

## User Flows

### Critical Path: First IFTA Filing
1. User signs up → onboarded with tour
2. Connects ELD provider (OAuth)
3. Imports Q1 mileage data (CSV)
4. Reviews state breakdown → fixes errors
5. Clicks "Submit to IFTA"
6. Receives confirmation + receipt
7. Success confetti 🎉

**Time to Value:** < 15 minutes

---

## Technical Constraints

### Performance
- Dashboard load: < 2 seconds
- CSV upload (10K rows): < 30 seconds
- Document search: < 500ms
- Mobile app: < 5 MB

### Security
- SOC 2 Type II (by Month 12)
- SSN/license encryption at rest
- Row-level security (RLS) on database
- 2FA for admin accounts

### Compliance
- FMCSA Part 391 (DQF requirements)
- IFTA tax reporting standards
- GDPR (driver data deletion)
- CCPA (California fleets)

---

## Out of Scope (v1)

❌ **Not Building:**
- Dispatch/load management (TMS)
- Fuel card integration
- Driver payroll
- Route optimization
- Telematics hardware
- Direct state filing API (will use agents until partnerships secured)

---

## Competitive Analysis

| Feature | PermitIQ Fleet | TruckingOffice | J.J. Keller | ELDs (Samsara) |
|---------|---------------|----------------|-------------|----------------|
| IFTA Automation | ✅ AI-powered | ❌ Manual | ⚠️ Semi-auto | ❌ None |
| Done-for-You Filing | ✅ Pro tier | ❌ | ✅ $$$$ | ❌ |
| Driver Wallet | ✅ PWA | ❌ | ❌ | ⚠️ App only |
| Rules Engine | 🚧 Roadmap | ❌ | ✅ | ❌ |
| Modern UI | ✅ | ❌ 2010 UI | ❌ Legacy | ✅ |
| Pricing | $49–$299/mo | $29/mo | $2K+/year | Bundled |

**Positioning:** "Samsara for compliance — automation + premium UX + expert help when needed."

---

## Pricing Tiers

### Starter ($49/month)
- Up to 10 trucks
- IFTA/IRP deadline tracking
- Document storage (5 GB)
- Email alerts
- Community support

### Pro ($99/month) ⭐ Most Popular
- Up to 50 trucks
- **Done-for-you filing service**
- ELD integrations
- Driver DQF + wallet
- Priority support

### Enterprise (Custom)
- Unlimited trucks
- Multi-user accounts
- API access
- Dedicated filing agent
- White-label option

**Free Trial:** 14 days, no credit card

---

## Roadmap Summary

| Phase | Timeline | Focus |
|-------|----------|-------|
| **Sprint 0** | ✅ Complete | Project setup, UI foundation |
| **Sprint 1** | Weeks 1–4 | Auth, ELD integration, filing timeline |
| **Sprint 2** | Weeks 5–8 | Driver wallet, DQF Lite, document OCR |
| **Sprint 3** | Weeks 9–12 | Done-for-you service, payment gateway |
| **Phase 2** | Months 4–6 | Rules engine, AI validation, maintenance |
| **Phase 3** | Months 7–12 | API, integrations, white-label |

---

## Open Questions

1. **State Filing APIs:** Can we get direct access to IFTA/IRP portals, or must we use agents indefinitely?
2. **OCR Accuracy:** What's acceptable error rate for license/med card expiration extraction? (Target: 90%+)
3. **Pricing Validation:** Will fleets pay $99/month for done-for-you, or is $49 the ceiling?
4. **ELD Partnerships:** Which provider should we prioritize? (Samsara has 40% market share)

---

## Appendix

### Compliance Filings Supported
- **IFTA** (International Fuel Tax Agreement) — Quarterly
- **IRP** (International Registration Plan) — Annual
- **UCR** (Unified Carrier Registration) — Annual
- **BOC-3** (Process Agent) — Annual
- **Medical Cards** (DOT Physical) — Every 2 years
- **Insurance Certificates** — Annual

### Tech Stack (Detailed)
- **Frontend:** Next.js 14, TailwindCSS, shadcn/ui, Framer Motion
- **Backend:** FastAPI (Python 3.11+), SQLAlchemy 2.0, Alembic
- **Database:** PostgreSQL (Supabase), Redis (caching)
- **Auth:** Supabase Auth + Row-Level Security
- **Storage:** Supabase Storage (documents, PDFs)
- **AI:** Anthropic Claude API (filing validation)
- **Integrations:** Samsara, Geotab, Motive REST APIs
- **Payments:** Stripe (subscriptions + filing fees)
- **Infrastructure:** Vercel (frontend), Fly.io (backend), Supabase (database)

---

**Approvals:**
- [ ] Product Lead
- [ ] Engineering Lead
- [ ] Design Lead
- [ ] CEO/Founder
