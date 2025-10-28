# PermitIQ Heavy-Haul Expansion Strategy

**Document Version:** 1.0
**Last Updated:** October 27, 2025
**Status:** Strategic Planning Phase

---

## 🎯 Executive Summary

**Opportunity:** Expand PermitIQ from baseline trucking compliance to heavy-haul/oversize permit automation

**Market Size:** ~40,000 heavy-haul fleets in US, 60% filing manually

**Revenue Potential:** $1.5M - $3M ARR by Year 2 (conservative to optimistic)

**Key Differentiation:** Multi-state permit automation + white-label agency partnerships

**Primary Risk:** Overbuilding before market validation

---

## 📊 Current State (As of Oct 2025)

### What We've Built (95% Complete)
- ✅ Authentication & user management
- ✅ Dashboard with KPIs
- ✅ Company/Truck/Driver CRUD
- ✅ Filing management (IFTA, UCR, IRP)
- ✅ Document upload with OCR (Claude Vision)
- ✅ CSV import for ELD data
- ✅ Email notifications (SendGrid)
- ✅ SMS alerts (Twilio)

### What We Cover (Baseline Compliance)
- IFTA (quarterly fuel tax)
- UCR (Unified Carrier Registration)
- BOC-3 (process agent filings)
- Insurance tracking
- Medical cards / driver qualification
- IRP (International Registration Plan)

**Market Position:** General trucking compliance SaaS (commodity market)

---

## 🚀 Heavy-Haul Expansion Vision

### What Heavy-Haul Fleets Need (That We Don't Have)

1. **Multi-State Oversize/Overweight Permit Automation**
   - Current Pain: Manual login to 5-10 state portals weekly
   - Our Solution: One dashboard → auto-submit to multiple states
   - Value: Saves 10-20 hrs/week per dispatcher
   - Pricing: $500-700/month premium tier

2. **Route Survey & Bridge Clearance Checker**
   - Current Pain: Manual route planning to avoid bridge/weight restrictions
   - Our Solution: Automated route safety checks (OSM + state DOT data)
   - Value: Prevents $5-10K fines and delays
   - Pricing: $150-300/month add-on

3. **Escort & Pilot Car Scheduling**
   - Current Pain: Phone tag with escort companies, no centralized system
   - Our Solution: Directory + calendar booking system
   - Value: Reduces coordination time by 70%
   - Pricing: $15-25 per load or $200/month unlimited

4. **Load & Axle Configuration Calculator**
   - Current Pain: Manual calculation of axle weights and spacing
   - Our Solution: Auto-calculate permit type required
   - Value: Prevents permit rejections and re-filings
   - Pricing: Included in Heavy-Haul Pro tier

5. **Permit Expiration & Renewal Alerts**
   - Current Pain: Missed renewals → fines and downtime
   - Our Solution: Automated alerts 30/14/7 days before expiration
   - Value: Zero missed deadlines
   - Pricing: Included in base tier

6. **Document Vault + DOT Audit Readiness**
   - Current Pain: Scattered documents, manual audit prep
   - Our Solution: Centralized vault + one-click "audit pack" export
   - Value: Pass DOT audits in 1 hour vs 1 week
   - Pricing: Included in Pro tier

7. **Permit Fee Tracker + Expense Analytics**
   - Current Pain: No visibility into total permit spend
   - Our Solution: Dashboard with spend by state/month/load
   - Value: Identify cost optimization opportunities
   - Pricing: $100/month add-on or included in Enterprise

---

## 💰 Revenue Model

### Pricing Tiers (Revised)

| Tier | Monthly Price | Target % | Features |
|------|---------------|----------|----------|
| **Basic Compliance** | $99 | 50% | IFTA, UCR, BOC-3, insurance, medical cards, basic alerts |
| **Heavy-Haul Pro** | $599 | 35% | All Basic + permit automation (3-5 states), load calculator, permit vault, DOT audit pack |
| **Enterprise + ELD Sync** | $999 | 10% | All Pro + unlimited states, route survey, analytics, API access, TruckerIQ integration |
| **Agency White-Label** | $99 base + $25/client | 5% | White-labeled platform for permit service companies |

### Additional Revenue Streams

**Per-Load Fees:** $15-25 per permit filed (for customers who prefer pay-as-you-go)
- Estimated: 30-40% of Heavy-Haul Pro customers opt for this
- Average: 20 loads/month per customer
- Revenue: $300-500/month per customer using this model

**Concierge Service:** $99/load for guaranteed 24-hour permit approval
- Target: 10% of customers use this for urgent loads
- Estimated: 5-10 loads/month across customer base

**Data Licensing (Year 2+):** Permit volume + route data sold to insurance/DOT contractors
- Estimated: $50K-100K/year additional revenue

---

## 📈 Revenue Forecasts

### Conservative Scenario (Year 2)

| Source | Clients | ARPU | ARR |
|--------|---------|------|-----|
| Direct Sales - Basic ($99) | 250 | $99 | $297K |
| Direct Sales - Pro ($599) | 100 | $599 | $719K |
| Direct Sales - Enterprise ($999) | 20 | $999 | $240K |
| Agency Partners (20 agencies × 25 clients) | 500 | $25 | $150K |
| Per-Load Fees (30% of Pro × 20 loads × $20) | — | — | $144K |
| **TOTAL** | **870** | — | **$1.55M ARR** |

**Assumptions:**
- 5% monthly churn
- CAC: $2,500 (direct), $500 (agency)
- 25-30 new direct clients/month
- 2-3 new agency partners/month

### Optimistic Scenario (Year 2)

| Source | Clients | ARPU | ARR |
|--------|---------|------|-----|
| Direct Sales - Basic ($99) | 400 | $99 | $475K |
| Direct Sales - Pro ($599) | 200 | $599 | $1.44M |
| Direct Sales - Enterprise ($999) | 50 | $999 | $599K |
| Agency Partners (40 agencies × 30 clients) | 1,200 | $25 | $360K |
| Per-Load Fees (40% of Pro × 25 loads × $20) | — | — | $480K |
| **TOTAL** | **1,850** | — | **$3.35M ARR** |

**Assumptions:**
- 4% monthly churn (improved retention)
- Strong agency channel growth (3-5 partners/month)
- Higher conversion to Pro tier (better positioning)

---

## 🛣️ Phased Execution Plan

### ⚠️ CRITICAL: Validate BEFORE Building (Weeks 1-2)

**Goal:** Confirm market assumptions before writing code

**Activities:**
1. **Customer Discovery Interviews** (10-15 fleet managers)
   - Target: Heavy-haul fleets with 10-50 trucks
   - Questions:
     - What's your #1 permit pain point?
     - How much time do you spend on permits weekly?
     - What do you pay permit brokers currently?
     - Would you pay $599/month for automated permits?
     - Which states do you operate in most?
   - Incentive: $50 Amazon gift card per 30-min call
   - **Success Metric:** 8/10 say they'd pay $500-700/month

2. **Competitive Analysis**
   - Sign up for trials: Oversize.io, HaulHub, Truck Permit Service
   - Document: Features, pricing, UX quality, gaps
   - **Success Metric:** Find 3-5 clear differentiation opportunities

3. **Agency Partner Validation**
   - Identify 50 target permit agencies (Google + LinkedIn)
   - Cold call 10 agencies with partnership pitch
   - **Success Metric:** 3+ express interest in pilot program

**Deliverables:**
- Customer interview summary report
- Competitive analysis matrix
- Target agency list (50 companies)
- Go/No-Go decision on heavy-haul expansion

**Investment:** 2 weeks, $500 (interview incentives)

---

### Phase 1: Quick Wins (Months 1-2)

**Goal:** Achieve "Heavy-Haul Ready" positioning without massive dev lift

**Features to Build:**

#### 1. Load & Axle Configuration Tool (2 weeks)
- **What:** Calculator for determining permit type based on load specs
- **Inputs:** Load dimensions, weight, axle count, axle spacing
- **Outputs:** Required permit type, estimated cost, state-specific rules
- **Tech Stack:**
  - React Hook Form + Zod validation
  - Simple calculation engine (no external APIs)
  - shadcn/ui form components
- **Value:** Instant credibility with heavy-haul segment
- **Files:**
  - `frontend/app/dashboard/calculators/load-axle/page.tsx`
  - `frontend/lib/calculators/axle-weight.ts`
  - `frontend/lib/validators/load-specs.ts`

#### 2. Permit Expiration Tracking (1 week)
- **What:** Extend existing alert system for state permits
- **Changes:**
  - Add "State Permit" to document types
  - Add fields: State, Permit Number, Load Type
  - Extend alert logic to include permits
- **Value:** Prevents missed renewals and fines
- **Files:**
  - Update `frontend/app/dashboard/documents/upload/page.tsx`
  - Update `supabase/functions/send-expiration-alerts/index.ts`

#### 3. Permit Document Vault Enhancement (1 week)
- **What:** Permit-specific fields + DOT audit pack export
- **Changes:**
  - Add permit metadata fields
  - "Export Audit Pack" button (generates PDF bundle)
  - Filter/search by state, permit type, status
- **Value:** DOT audit readiness
- **Files:**
  - Update `frontend/app/dashboard/documents/page.tsx`
  - Create `frontend/lib/pdf/audit-pack-generator.ts`

**Total Time:** 4 weeks
**Total Cost:** 1 full-time developer
**Revenue Impact:** Can now sell Heavy-Haul Pro at $599/mo

---

### Phase 2: Texas Permit Automation (Months 3-5)

**Goal:** Prove single-state automation before scaling to 50 states

**Why Texas First:**
- Largest heavy-haul market in US
- Reasonably modern online portal (easier to automate)
- High customer demand
- Proves ROI before expanding

**What to Build:**

#### 1. Texas Permit Request Form (1 week)
- Form with Texas-specific fields
- Auto-populate from truck/load data
- Validate against Texas rules (weight limits, dimensions)

#### 2. Texas Portal Integration (3-4 weeks)
- **Option A:** API integration (if Texas offers API)
- **Option B:** Web scraper + form automation (Puppeteer/Playwright)
- **Option C:** Manual workflow tool (staff submits, we track status)
- Submit permit request to Texas portal
- Poll for approval status
- Download permit PDF when approved

#### 3. Permit Status Tracking (1 week)
- Database schema for permit records
- Status: pending → submitted → approved → active → expired
- Real-time updates in dashboard
- Email/SMS notifications on status change

#### 4. Permit Storage & Retrieval (1 week)
- Store permit PDFs in Supabase Storage
- Link to truck and load records
- Download/print functionality

**Validation Criteria (Before Expanding to More States):**
- ✅ Successfully file 50 permits
- ✅ 95%+ approval rate (minimal rejections)
- ✅ Average processing time < 48 hours
- ✅ Zero manual intervention after submission
- ✅ 10+ paying customers using Texas automation

**Total Time:** 6-8 weeks
**Investment:** 1 developer + 1 QA tester
**Decision Point:** If successful → expand to FL, GA, CA. If blocked → pivot to "permit assistant" tool

---

### Phase 3: Agency White-Label Program (Months 4-6)

**Goal:** Build distribution channel through permit service companies

**Why This is High-Leverage:**
- Agencies have existing client relationships → instant credibility
- Lower CAC ($500 vs $2,500 for direct sales)
- Faster path to 1,000+ end users
- Agencies sell and support → we just provide platform

**What to Build:**

#### 1. Multi-Tenant Architecture (2 weeks)
- Agency admin can create/manage client accounts
- Clients can only see their own data (RLS policies)
- Agency dashboard shows all clients
- Billing dashboard (tracks revenue per client)

#### 2. White-Label Branding (2 weeks)
- Agency can upload logo
- Customize color scheme (primary/secondary colors)
- Custom domain support (e.g., permits.agencyname.com)
- Email notifications sent from agency domain

#### 3. Partner Portal (1 week)
- Agency signup/onboarding flow
- Pricing calculator (shows revenue potential)
- Client invitation system
- Support resources and documentation

#### 4. Pilot Program (8 weeks)
- Recruit 5 agencies for 90-day free trial
- Weekly check-in calls
- Gather feedback on features and pricing
- Create case studies and testimonials

**Pricing Model:**
- $99/month base (agency license)
- $25/month per active client
- Example: Agency with 50 clients pays $99 + ($25 × 50) = $1,349/mo

**Success Metrics:**
- 5 pilot agencies by Month 6
- 20+ agencies by Month 12
- Average 25-30 clients per agency
- 500+ end-users via channel by Year 2

**Total Time:** 13 weeks (overlaps with Phase 2)
**Revenue Impact:** $150K-360K ARR from channel alone

---

### Phase 4: Expand to 3-5 Key States (Months 6-10)

**Goal:** Cover 80% of customer permit volume with 5 states

**Target States (by heavy-haul volume):**
1. ✅ Texas (built in Phase 2)
2. Florida
3. Georgia
4. California
5. Ohio or Pennsylvania

**Build Process (per state):**
1. Research state portal (2-3 days)
2. Build integration (2-4 weeks)
3. Test with 10 pilot customers (2 weeks)
4. Launch and monitor (ongoing)

**Timeline:**
- Month 6-7: Florida
- Month 7-8: Georgia
- Month 8-9: California
- Month 9-10: Ohio

**Decision Criteria for Additional States:**
- Customer demand (how many requests per state)
- Portal complexity (API availability, automation difficulty)
- Market size (number of heavy-haul fleets operating there)

**Total Time:** 4-5 months (staggered, 1 state per month)
**Revenue Impact:** Each state unlocks $50K-100K additional ARR

---

### Phase 5: Route Survey & Escort Tools (Months 8-12)

**Goal:** Add high-value features that increase switching costs

#### 1. Route Survey Tool (6 weeks)
- **Option A:** Build from scratch using OpenStreetMap + state DOT data
  - High effort, full control
  - Estimated cost: $50K-100K development
- **Option B:** Partner with PC*Miler or ALK Technologies
  - Lower effort, licensing fees ($5K-15K/year)
  - Recommended for MVP

**Recommended: Partner first, build later if needed**

#### 2. Escort Directory & Scheduling (4 weeks)
- Directory of approved escort companies (by state)
- Calendar booking interface
- Email/SMS confirmations
- **NOT a marketplace** (no payment processing initially)
- Payments happen offline between fleet and escort

**Total Time:** 10 weeks
**Revenue Impact:** Increases retention, justifies $599+ pricing

---

## 🎯 Go-to-Market Strategy

### Direct Sales (Target: 250-400 clients Year 2)

**Channel 1: Content Marketing + SEO**
- Blog posts: "Complete Guide to [State] Oversize Permits"
- YouTube tutorials: "How to File IFTA in 10 Minutes"
- Case studies: "How [Fleet] Saved 20 Hours/Week with PermitIQ"
- **Timeline:** Start Month 1, compounds over 6-12 months
- **CAC:** $500-1,000 per customer

**Channel 2: Paid Ads (Google + Facebook)**
- Google Search: "oversize permit software", "[state] permit automation"
- Facebook: Target job titles "Fleet Manager", "Dispatcher", "Owner-Operator"
- **Budget:** $5K-10K/month starting Month 3
- **CAC:** $1,500-2,500 per customer

**Channel 3: Industry Events & Trade Shows**
- Mid-America Trucking Show (Louisville, March)
- Great American Trucking Show (Dallas, August)
- State trucking association events
- **Cost:** $5K-10K per event (booth + travel)
- **Expected:** 20-30 qualified leads per event

**Channel 4: Referral Program**
- Give $100 for each referral that converts
- Referred customer gets 20% off first 3 months
- **Conversion Rate:** 30-40% (high because of trust)

### Agency Partner Channel (Target: 20-40 partners Year 2)

**Recruiting Strategy:**

**Phase 1: Direct Outreach (Months 4-6)**
1. Build list of 100 target agencies
   - Google: "oversize permit services" + state names
   - Industry directories
   - LinkedIn search
2. Cold email campaign (personalized, not spam)
   - Subject: "Partner with PermitIQ - 3x Your Capacity"
   - Pitch: We provide platform, you keep client relationships
   - Offer: 90-day free pilot
3. Follow-up calls
   - Demo the white-label platform
   - Show revenue calculator
   - Close 5 pilots

**Phase 2: Partner Referrals (Months 7-12)**
- Pilot agencies refer other agencies (network effect)
- Offer $500 referral bonus for each new agency partner
- Create partner advisory board (top 5 agencies)

**Phase 3: Inbound (Month 9+)**
- Launch partner website: partners.permitiq.com
- SEO: "white label permit software"
- Partner testimonials and case studies

**Success Metrics:**
- Month 6: 5 pilot agencies
- Month 9: 15 total agencies
- Month 12: 25-40 agencies
- Year 2: 500-1,200 end-users via channel

---

## 🚨 Risk Analysis

### High-Impact Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| **State permit APIs don't exist or break frequently** | High (70%) | High | Build "permit assistant" mode (not full automation). Partner with manual permit brokers for states without APIs. Set customer expectations correctly. |
| **Market smaller than estimated (not 40K fleets)** | Medium (40%) | High | Validate with customer interviews in Week 1-2. Have fallback to general trucking market. Build features that work for both segments. |
| **Customer acquisition cost too high (>$5K)** | Medium (50%) | High | Focus on agency channel (lower CAC). Double down on content marketing. Implement strong referral program. |
| **Agency partners don't adopt white-label** | Medium (40%) | Medium | Run 5-agency pilot before scaling. Iterate on pricing/features based on feedback. Offer generous trial period. |
| **Competitive response (Oversize.io cuts prices 50%)** | Low (20%) | Medium | Differentiate on UX, integrations (TruckerIQ), and support quality. Build switching costs (data, integrations). Focus on enterprise features. |

### Medium-Impact Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| **Development takes 2x longer than estimated** | High (60%) | Medium | Build MVP features first. Cut scope aggressively. Hire additional developers if needed. |
| **Churn higher than 5% monthly** | Medium (40%) | Medium | Invest in onboarding. Add customer success team. Build lock-in features (data, integrations). |
| **State regulations change, breaking automations** | Medium (30%) | Medium | Build monitoring system for state portal changes. Have manual fallback. Alert customers proactively. |
| **Can't recruit developers with permit domain knowledge** | Low (20%) | Low | Hire generalist developers, train on domain. Partner with industry consultants. Document domain knowledge extensively. |

---

## 📏 Success Metrics & KPIs

### Product Metrics

**Month 3:**
- ✅ Load calculator: 100+ uses
- ✅ Permit vault: 50+ permits uploaded
- ✅ Texas automation: 10+ permits filed successfully

**Month 6:**
- ✅ 3 states automated (TX, FL, GA)
- ✅ 5 agency partners piloting
- ✅ 500+ permits filed through platform

**Month 12:**
- ✅ 5 states automated
- ✅ 20+ agency partners active
- ✅ 2,000+ permits filed
- ✅ 95%+ permit approval rate

### Business Metrics

**Month 6:**
- 50 paying customers
- $30K MRR
- $360K ARR run rate
- CAC: $2,500
- LTV:CAC = 10:1

**Month 12:**
- 200 paying customers
- $100K MRR
- $1.2M ARR
- CAC: $2,000 (improved)
- LTV:CAC = 12:1
- Churn: 4-5% monthly

**Month 24:**
- 500-1,000 paying customers
- $200K-300K MRR
- $2.4M-3.6M ARR
- CAC: $1,500 (agency channel maturing)
- Gross margin: 70%+

---

## 💡 Alternative Strategies to Consider

*See ALTERNATIVE-STRATEGIES.md for detailed analysis of other paths to market*

---

## 🎬 Next Actions (This Week)

### Immediate (Next 7 Days)

**Day 1-2: Customer Interview Prep**
- [ ] Create interview script with 10-12 questions
- [ ] Build target list of 20 fleet managers (LinkedIn, industry groups)
- [ ] Set up Calendly for easy scheduling
- [ ] Prepare $50 Amazon gift cards

**Day 3-5: Competitive Research**
- [ ] Sign up for Oversize.io trial ($299)
- [ ] Demo HaulHub (request demo)
- [ ] Document: features, pricing, UX, gaps
- [ ] Create competitive matrix

**Day 6-7: Agency Target List**
- [ ] Google search: "oversize permit services" + top 10 states
- [ ] Build spreadsheet with 50 agencies (name, website, contact)
- [ ] Draft partnership pitch email
- [ ] Create agency pitch deck (10 slides)

### Week 2: Validation

**Customer Interviews:**
- [ ] Complete 10-15 interviews
- [ ] Synthesize findings into report
- [ ] Validate pricing ($500-700/mo acceptable?)
- [ ] Identify top 3-5 must-have features

**Go/No-Go Decision:**
- [ ] If 70%+ validate market → Proceed to Phase 1
- [ ] If 40-70% → Adjust strategy, re-validate
- [ ] If <40% → Pivot to alternative strategy

### Month 1: Build Quick Wins

- [ ] Load & Axle Calculator (2 weeks)
- [ ] Permit Expiration Tracking (1 week)
- [ ] Permit Vault Enhancement (1 week)
- [ ] Launch Heavy-Haul Pro tier at $599/mo
- [ ] Get first 10 Heavy-Haul Pro customers

---

## 📚 Resources & Links

### Market Research
- FMCSA Heavy-Haul Statistics: [link]
- State DOT Permit Portals: [directory]
- Industry Reports: [list]

### Competitors
- Oversize.io: https://oversize.io
- HaulHub: https://haulhub.com
- Truck Permit Service: [link]

### Technology Partners
- PC*Miler (route planning): https://www.pcmiler.com
- ALK Technologies: https://www.alk.com

### Internal Docs
- Product Requirements: `docs/PRD.md`
- Current Status: `docs/STATUS.md`
- Alternative Strategies: `docs/ALTERNATIVE-STRATEGIES.md`

---

## 📝 Document History

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| Oct 27, 2025 | 1.0 | Initial strategy document | Claude + User |

---

**Last Review Date:** October 27, 2025
**Next Review Date:** November 15, 2025 (after validation phase)
**Owner:** PermitIQ Product Team
