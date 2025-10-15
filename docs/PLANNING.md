# PermitIQ Fleet — 90-Day Execution Plan

**Planning Period:** October 2025 – January 2026
**Current Phase:** Sprint 1 (Weeks 1–4)
**Last Updated:** October 6, 2025

---

## Overview

This document outlines the tactical execution plan to take PermitIQ Fleet from **Sprint 0 (Complete)** → **MVP Launch (Day 90)**.

### Success Criteria
- ✅ 100 active users by Day 90
- ✅ 80%+ IFTA filing accuracy
- ✅ < 2% missed deadlines
- ✅ 14-day free trial → 40% conversion to paid

---

## Sprint 0: Foundation ✅ **COMPLETE**

**Duration:** Completed September 30, 2025
**Goal:** Project scaffolding, UI foundation, database models

### Completed
- ✅ Next.js 14 + FastAPI project structure
- ✅ Database models (Companies, Users, Trucks, Filings, Alerts)
- ✅ Alembic migrations setup
- ✅ Supabase PostgreSQL schema with RLS policies
- ✅ shadcn/ui component library integrated
- ✅ Landing page + pricing page
- ✅ Dashboard shell with premium UX (glassmorphism, animations)
- ✅ Docker Compose for local development

### Tech Debt Identified
- ⚠️ Auth flow incomplete (JWT vs Supabase Auth decision pending)
- ⚠️ Backend API routes exist but not fully implemented
- ⚠️ Frontend forms created but not connected to backend
- ⚠️ No tests written yet

---

## Sprint 1: Authentication & ELD Integration 🚧 **IN PROGRESS**

**Duration:** Weeks 1–4 (Oct 7 – Nov 3, 2025)
**Goal:** Complete user auth flow + first ELD CSV import

### Week 1: Authentication (Oct 7–13)
**Priority:** Critical
**Owner:** Backend + Frontend

#### Tasks
1. **Decide Auth Strategy** (Day 1)
   - ✅ Decision: Use Supabase Auth (simpler than custom JWT)
   - Remove backend JWT code
   - Keep FastAPI for business logic only

2. **Backend: Supabase Integration** (Days 2–3)
   - Install Supabase Python client
   - Update `core/security.py` to validate Supabase tokens
   - Modify `get_current_user` dependency
   - Test with Postman

3. **Frontend: Auth Pages** (Days 2–4)
   - Complete `/app/(auth)/login/page.tsx`
   - Complete `/app/(auth)/register/page.tsx`
   - Wire up Supabase auth context
   - Add protected route wrapper
   - Test sign up → login → dashboard flow

4. **Database: User Sync** (Day 5)
   - Ensure `profiles` table syncs with `auth.users`
   - Test RLS policies (users can only see their company's data)
   - Add company creation flow on first login

**Acceptance Criteria:**
- [ ] User can register with email/password
- [ ] Email confirmation works
- [ ] Login redirects to dashboard
- [ ] Logout clears session
- [ ] Protected routes redirect to /login if unauthenticated

---

### Week 2: ELD CSV Import (Oct 14–20)
**Priority:** Critical
**Owner:** Backend

#### Tasks
1. **Research ELD Formats** (Day 1)
   - Download sample CSVs from Samsara, Geotab, Motive
   - Document column mappings (Date, VIN, State, Miles, Fuel)
   - Create test fixtures

2. **Backend: CSV Parser** (Days 2–3)
   - Create `/api/filings/ifta/import` endpoint
   - Accept file upload (CSV, max 10 MB)
   - Parse with Pandas
   - Validate:
     - All VINs exist in database
     - Total miles > 0
     - No negative fuel values
     - State codes valid (2-letter abbreviations)
   - Return errors array if validation fails

3. **Backend: Data Normalization** (Day 4)
   - Aggregate miles/fuel by state
   - Calculate tax liability per state
   - Store in `filings` table with status = "pending"

4. **Frontend: Upload UI** (Day 5)
   - Build file upload component (drag-and-drop)
   - Show progress bar
   - Display validation errors (if any)
   - Preview data table before submitting

**Acceptance Criteria:**
- [ ] Upload Samsara CSV → see state breakdown in < 30 sec
- [ ] Invalid CSV shows clear error messages
- [ ] Data saved to database correctly
- [ ] User can edit before final submission

---

### Week 3: Filing Timeline UI (Oct 21–27)
**Priority:** High
**Owner:** Frontend

#### Tasks
1. **API: Get Upcoming Filings** (Day 1)
   - Create `/api/filings/timeline` endpoint
   - Return filings sorted by `expiration_date`
   - Include days_until_due calculation
   - Filter by company_id (from JWT/session)

2. **Component: Timeline Widget** (Days 2–3)
   - Build 30-day countdown cards
   - Color-code by urgency:
     - Green: > 30 days
     - Yellow: 7–30 days
     - Red: < 7 days
     - Pulsing red: Overdue
   - "File Now" CTA button

3. **Component: Filing Detail Modal** (Day 4)
   - Click filing → see full details
   - Show: Filing type, due date, status, amount, notes
   - Edit/delete buttons

4. **Notifications: Email Alerts** (Day 5)
   - Backend: Schedule daily cron job
   - Check filings expiring in 30/14/7/3/1 days
   - Send email via SendGrid
   - Mark alert as sent (prevent duplicates)

**Acceptance Criteria:**
- [ ] Dashboard shows next 5 deadlines
- [ ] Colors accurately reflect urgency
- [ ] Email alerts sent on schedule
- [ ] No duplicate emails

---

### Week 4: Company & Truck Management (Oct 28 – Nov 3)
**Priority:** High
**Owner:** Full-stack

#### Tasks
1. **Company Profile Page** (Days 1–2)
   - Complete `/dashboard/company/page.tsx`
   - Form: USDOT, MC Number, Name, Address, Phone
   - Validation with Zod
   - Save to Supabase `companies` table

2. **Truck Management** (Days 3–4)
   - Complete `/dashboard/trucks/page.tsx` (list view)
   - Complete `/dashboard/trucks/new/page.tsx` (add truck)
   - Complete `/dashboard/trucks/[id]/edit/page.tsx` (edit truck)
   - Form fields: VIN, License Plate, State, Year, Make, Model
   - Validation: VIN must be 17 characters

3. **Data Migration** (Day 5)
   - Run `setup_test_data.sql` to populate sample data
   - Test with 10 trucks, 20 filings, 5 alerts

**Acceptance Criteria:**
- [ ] User can add/edit/delete trucks
- [ ] VIN validation works
- [ ] Trucks appear in dropdowns (filing forms)
- [ ] Sample data loads correctly

---

## Sprint 2: Driver Features & Document Management 📅 **UPCOMING**

**Duration:** Weeks 5–8 (Nov 4 – Dec 1, 2025)
**Goal:** Launch Driver Wallet PWA + DQF Lite

### Week 5: Document Upload & OCR (Nov 4–10)

#### Tasks
1. **Supabase Storage Setup**
   - Create buckets: `truck-docs`, `driver-docs`, `receipts`
   - Set RLS policies (users can only see their company's files)

2. **Backend: File Upload API**
   - `/api/documents/upload` endpoint
   - Accept PDF/JPG/PNG (max 5 MB)
   - Store in Supabase Storage
   - Save metadata in `documents` table (new model)

3. **OCR: Expiration Date Extraction**
   - Integrate Anthropic Claude API
   - Send image → ask Claude to extract expiration date
   - Parse response → validate date format
   - Fallback: Manual entry if OCR fails

4. **Frontend: Upload Component**
   - Drag-and-drop file upload
   - Show preview (PDF thumbnail, image preview)
   - Edit extracted expiration date if wrong
   - Tag by category (Insurance, Registration, Medical Card)

**Acceptance Criteria:**
- [ ] Upload insurance cert → expiration auto-filled 90%+ accuracy
- [ ] Files stored securely in Supabase
- [ ] Only company members can access files

---

### Week 6: Driver Qualification File (DQF) (Nov 11–17)

#### Tasks
1. **Database: Driver Model**
   - Create `drivers` table (if not exists)
   - Fields: name, license_number, hire_date, status, company_id
   - Relationships: drivers → documents

2. **Frontend: Driver List Page**
   - `/dashboard/drivers/page.tsx`
   - Table: Name, License #, Hire Date, Compliance %
   - Compliance % = (uploaded docs / required docs) * 100

3. **Frontend: Driver Profile**
   - `/dashboard/drivers/[id]/page.tsx`
   - Tabs: Info, Documents, History
   - Checklist: CDL, Medical Card, MVR, Clearinghouse Consent
   - Upload buttons for each doc type

4. **Alerts: Driver Doc Expiration**
   - Same alert system as filings
   - Notify 60/30/14 days before med card expires

**Acceptance Criteria:**
- [ ] Add new driver → see empty checklist
- [ ] Upload CDL → compliance % updates
- [ ] Red badge if any doc expired

---

### Week 7: Driver Mobile Wallet (PWA) (Nov 18–24)

#### Tasks
1. **PWA Setup**
   - Install `next-pwa` package
   - Configure `manifest.json` (app name, icon, colors)
   - Add service worker for offline caching

2. **Driver Login Flow**
   - Drivers use same Supabase auth
   - Role-based redirect (drivers → wallet, admins → dashboard)

3. **Wallet UI**
   - Minimal, mobile-first design
   - List of uploaded docs with expiration dates
   - Tap doc → full-screen PDF viewer
   - QR code button → generate shareable link

4. **Offline Mode**
   - Cache all PDFs locally (IndexedDB)
   - Work without internet
   - Sync when reconnected

**Acceptance Criteria:**
- [ ] Driver can install app on phone
- [ ] View docs without internet
- [ ] QR code works (inspector can scan)

---

### Week 8: Audit Feed & Activity Log (Nov 25 – Dec 1)

#### Tasks
1. **Backend: Events Table**
   - Track all actions: filing created, doc uploaded, truck added
   - Fields: event_type, user_id, company_id, timestamp, details (JSON)

2. **API: Activity Feed**
   - `/api/events` endpoint
   - Paginated (20 per page)
   - Filter by date range, user, event type

3. **Frontend: Activity Widget**
   - Dashboard sidebar
   - Show last 10 events
   - Icons for each event type
   - "View All" link

**Acceptance Criteria:**
- [ ] Every action logged
- [ ] Feed updates in real-time (optional: Supabase Realtime)
- [ ] Audit-ready (can export as CSV)

---

## Sprint 3: Pro Tier & Payment Gateway 📅 **UPCOMING**

**Duration:** Weeks 9–12 (Dec 2–29, 2025)
**Goal:** Launch "Done-for-You" filing service

### Week 9: Stripe Integration (Dec 2–8)

#### Tasks
1. **Stripe Setup**
   - Create products: Starter ($49), Pro ($99), Enterprise (custom)
   - Set up subscription billing
   - Add webhook endpoint for payment events

2. **Backend: Subscription Logic**
   - `/api/subscribe` endpoint
   - Check current tier
   - Upgrade/downgrade flow
   - Cancel subscription

3. **Frontend: Pricing Page**
   - Update `/app/pricing/page.tsx`
   - "Upgrade" buttons
   - Stripe Checkout integration
   - Success page

**Acceptance Criteria:**
- [ ] User can subscribe to Pro tier
- [ ] Payment successful → `companies.subscription_tier` updates
- [ ] Features gated by tier (auto-filing only for Pro+)

---

### Week 10: Filing Agent Queue (Dec 9–15)

#### Tasks
1. **Database: Filing Queue**
   - Add `assigned_agent_id` to `filings` table
   - Status: "pending_review" → "in_progress" → "completed"

2. **Backend: Agent Assignment**
   - Auto-assign oldest pending filing to available agent
   - Email notification to agent

3. **Frontend: Agent Dashboard**
   - `/dashboard/agent/queue` (admin-only route)
   - List of pending filings
   - "Claim" button
   - Form to upload receipt + confirmation #

**Acceptance Criteria:**
- [ ] Pro user submits filing → appears in agent queue
- [ ] Agent claims, completes, uploads receipt
- [ ] User notified via email

---

### Week 11: Testing & Bug Fixes (Dec 16–22)

#### Tasks
1. **Backend Tests**
   - Write pytest tests for all API endpoints
   - Test auth, CRUD, file upload, CSV import
   - Aim for 80%+ coverage

2. **Frontend Tests**
   - Component tests (Jest + React Testing Library)
   - E2E tests (Playwright or Cypress)
   - Test critical paths (signup → upload CSV → view timeline)

3. **Bug Bash**
   - Internal team testing
   - Fix high-priority bugs
   - Performance optimization

---

### Week 12: Soft Launch Prep (Dec 23–29)

#### Tasks
1. **Deployment**
   - Deploy frontend to Vercel
   - Deploy backend to Fly.io
   - Run Supabase migration in production

2. **Monitoring**
   - Set up Sentry (error tracking)
   - Add Plausible or Posthog (analytics)
   - Create health check endpoint

3. **Beta Users**
   - Invite 10 trucking companies
   - Onboard manually
   - Collect feedback

**Acceptance Criteria:**
- [ ] Production deployment successful
- [ ] 10 beta users onboarded
- [ ] No critical bugs

---

## Phase 2: Intelligence Layer 🔮 **FUTURE**

**Duration:** Months 4–6 (Jan – Mar 2026)
**Goal:** Rules engine, AI validation, predictive alerts

### Features
- Regulatory rules engine (FMCSA scraper)
- AI-powered filing validation (Claude API)
- 90-day compliance forecast
- Geo-alerts (state boundary crossings via Samsara)
- Maintenance compliance (DVIR)
- Driver safety scores

**Success Metrics:**
- 95%+ filing accuracy
- 0 missed deadlines
- 50% reduction in user errors

---

## Phase 3: Ecosystem 🌐 **FUTURE**

**Duration:** Months 7–12 (Apr – Sep 2026)
**Goal:** Open API, integrations, white-label

### Features
- Public API + webhooks
- QuickBooks sync
- Zapier integration
- White-label for filing agents
- Mobile apps (iOS, Android)
- Multi-language support

**Success Metrics:**
- 50+ API users
- 3+ integration partnerships
- 5+ white-label customers

---

## Risk Management

### High Risks
1. **ELD Integration Complexity**
   - Mitigation: Start with CSV import, add OAuth later
   - Fallback: Manual entry

2. **OCR Accuracy**
   - Mitigation: Use Claude API (better than Tesseract)
   - Fallback: Manual date entry

3. **Agent Capacity (Done-for-You Service)**
   - Mitigation: Limit Pro tier to 100 users initially
   - Hire contractors as needed

### Medium Risks
1. **Auth Migration** (JWT → Supabase)
   - Mitigation: Keep it simple, use Supabase Magic Links if email/password is complex

2. **Database Schema Changes**
   - Mitigation: Use Alembic migrations rigorously
   - Test rollback procedures

### Low Risks
1. **UI Polish**
   - Already ahead with PREMIUM-TRANSFORMATION-GUIDE
   - Framer Motion, glassmorphism implemented

---

## Resource Allocation

| Role | Weeks 1–4 | Weeks 5–8 | Weeks 9–12 |
|------|-----------|-----------|------------|
| **Backend Dev** | Auth, ELD CSV | OCR, Events | Stripe, Agent Queue |
| **Frontend Dev** | Auth UI, Timeline | Driver Wallet PWA | Pricing, Agent Dashboard |
| **Full-stack** | Trucks CRUD | DQF Pages | Testing |
| **Design** | N/A (UI done) | Wallet branding | Agent UX |

---

## Communication Cadence

- **Daily Standups:** 15 min, 9 AM
- **Sprint Planning:** Monday Week 1, 9 AM
- **Sprint Demo:** Friday Week 4, 3 PM
- **Retrospective:** Friday Week 4, 4 PM

---

## Definition of Done

A feature is **DONE** when:
- ✅ Code written & reviewed
- ✅ Tests written (unit + integration)
- ✅ Deployed to staging
- ✅ Tested by product owner
- ✅ Documentation updated
- ✅ No critical bugs

---

**Next Review:** End of Week 4 (Nov 3, 2025)
**Approved by:** [Your Name]
