# PermitIQ Fleet

> Your fleet's compliance co-pilot. Stay road-legal. Every filing. Every deadline.

**PermitIQ Fleet** automates trucking compliance — IFTA, IRP, permits, and driver qualification — through AI, automation, and integrations with top ELD providers.

[![Status](https://img.shields.io/badge/status-Sprint%201-blue)]()
[![Version](https://img.shields.io/badge/version-2.0.0-green)]()
[![Architecture](https://img.shields.io/badge/architecture-Supabase--Only-orange)]()

---

## 🚀 Quick Start

```bash
# Clone repository
git clone https://github.com/your-org/permitiq-fleet.git
cd permitiq-fleet/frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# Run development server
npm run dev
```

**Access:** http://localhost:3000

**Next steps:** See [docs/SETUP.md](docs/SETUP.md) for detailed Supabase configuration.

---

## 📋 Features

- ✅ **Automated IFTA/IRP Filing** — Import ELD data, generate reports in seconds
- ✅ **30-Day Timeline** — Never miss a deadline with color-coded countdown
- ✅ **Document Hub** — Centralize truck/driver docs with expiration tracking
- 🚧 **Driver Wallet (PWA)** — Offline access to compliance documents
- 🚧 **DQF Lite** — Driver qualification file management
- 🆕 **Done-for-You Service** — Pro tier: we file permits for you
- 🆕 **ELD Integrations** — Samsara, Geotab, Motive (coming soon)

---

## 🛠 Tech Stack

### Frontend & Backend (All-in-One)
- **Framework:** [Next.js 14](https://nextjs.org/) (App Router)
- **Styling:** [TailwindCSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- **Language:** TypeScript (strict mode)
- **State:** [React Query](https://tanstack.com/query) (for Supabase queries)
- **Forms:** [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)

### Backend Services (Supabase)
- **Database:** [PostgreSQL](https://www.postgresql.org/) with Row-Level Security
- **Auth:** [Supabase Auth](https://supabase.com/docs/guides/auth) (email, OAuth)
- **Storage:** [Supabase Storage](https://supabase.com/docs/guides/storage) (PDFs, images)
- **Realtime:** [Supabase Realtime](https://supabase.com/docs/guides/realtime) (live alerts)
- **Edge Functions:** [Deno](https://deno.land/) for complex server logic

### Infrastructure
- **Hosting:** [Vercel](https://vercel.com/) (Next.js app + serverless)
- **Database:** [Supabase](https://supabase.com/) (managed PostgreSQL)
- **Payments:** [Stripe](https://stripe.com/)
- **AI:** [Anthropic Claude](https://www.anthropic.com/claude) API
- **Analytics:** [Plausible](https://plausible.io/) or [Posthog](https://posthog.com/)

### Integrations (Planned)
- **ELD Providers:** Samsara, Geotab, Motive APIs
- **Accounting:** QuickBooks Online
- **Notifications:** SendGrid (email), Twilio (SMS)

---

## 📁 Project Structure

```
permitiq-fleet/
├── frontend/                      # Next.js application (ENTIRE APP)
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── layout.tsx            # Root layout (Supabase provider)
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx    # Login with Supabase Auth
│   │   │   └── register/page.tsx # Registration
│   │   ├── dashboard/
│   │   │   ├── layout.tsx        # Dashboard shell
│   │   │   ├── page.tsx          # Main dashboard
│   │   │   ├── company/page.tsx  # Company profile
│   │   │   ├── trucks/           # Truck management
│   │   │   ├── filings/          # Filing management
│   │   │   ├── drivers/          # Driver DQF
│   │   │   └── settings/page.tsx
│   │   └── api/                  # Next.js API routes (optional)
│   ├── components/
│   │   ├── ui/                   # shadcn/ui primitives
│   │   ├── dashboard/            # Dashboard widgets
│   │   └── auth/                 # Auth components
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts         # Browser Supabase client
│   │   │   ├── server.ts         # Server Supabase client
│   │   │   └── queries.ts        # Reusable queries
│   │   ├── utils.ts              # Utilities
│   │   └── validators.ts         # Zod schemas
│   ├── hooks/
│   │   ├── useAuth.ts            # Auth hook
│   │   ├── useFilings.ts         # Filings hook (React Query)
│   │   └── useTrucks.ts          # Trucks hook
│   └── types/
│       └── database.ts           # Generated Supabase types
│
├── supabase/                      # Supabase configuration
│   ├── migrations/               # Database migrations
│   ├── functions/                # Edge Functions
│   │   ├── process-csv/          # CSV import logic
│   │   ├── send-alerts/          # Daily alert job
│   │   └── validate-filing/      # AI filing validation
│   └── seed.sql                  # Test data
│
├── docs/                         # Documentation
│   ├── PRD.md                    # Product requirements
│   ├── PLANNING.md               # Sprint roadmap
│   ├── STATUS.md                 # Current progress
│   ├── CLAUDE.md                 # AI assistant context
│   └── SETUP.md                  # Supabase setup guide
│
├── _archived_backend/            # Old FastAPI code (reference only)
└── README.md                     # This file
```

---

## 🎯 Compliance Filings Supported

| Filing Type | Frequency | Description |
|-------------|-----------|-------------|
| **IFTA** | Quarterly | International Fuel Tax Agreement |
| **IRP** | Annual | International Registration Plan |
| **UCR** | Annual | Unified Carrier Registration |
| **BOC-3** | Annual | Process Agent Filing |
| **Medical Cards** | Every 2 years | DOT Physical Certification |
| **Insurance** | Annual | Insurance Certificates |

---

## 🔧 Environment Variables

Create `frontend/.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_ENV=development

# Stripe (for payments)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AI (Claude API)
ANTHROPIC_API_KEY=sk-ant-...

# Email (SendGrid)
SENDGRID_API_KEY=SG...

# Optional: Analytics
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=permitiq.com
```

---

## 📚 Documentation

- **[Product Requirements (PRD)](docs/PRD.md)** — Full feature specifications
- **[Planning & Roadmap](docs/PLANNING.md)** — 6-week sprint plan
- **[Current Status](docs/STATUS.md)** — What's done, in progress, blocked
- **[Claude AI Context](docs/CLAUDE.md)** — How to use AI for development
- **[Setup Guide](docs/SETUP.md)** — Detailed Supabase configuration

---

## 🧪 Testing

```bash
cd frontend

# Run tests
npm test

# E2E tests
npm run test:e2e

# Lint
npm run lint

# Type check
npm run type-check
```

---

## 🚢 Deployment

### 1. Deploy Supabase (Database)

```bash
# Run migration
npx supabase db push

# Seed test data (optional)
npx supabase db seed
```

### 2. Deploy Next.js (Vercel)

```bash
cd frontend
vercel --prod
```

**That's it!** No separate backend server needed.

---

## 🗺 Roadmap

| Phase | Timeline | Status |
|-------|----------|--------|
| Sprint 0: Setup | ✅ Complete | Foundation, UI, models |
| Sprint 1: Auth & CRUD | 🚧 Week 1 of 4 | Supabase Auth, basic operations |
| Sprint 2: CSV & Timeline | 📅 Weeks 5–6 | ELD import, filing timeline |
| Sprint 3: Driver Features | 📅 Weeks 7–8 | DQF, Driver Wallet PWA |
| Sprint 4: Pro Service | 📅 Weeks 9–10 | Done-for-you filing, Stripe |
| Phase 2: Intelligence | 📅 Months 3–4 | Rules engine, AI validation |
| Phase 3: Ecosystem | 📅 Months 5–6 | API, integrations |

**Estimated MVP:** 10 weeks (vs 12 weeks with FastAPI)

See [PLANNING.md](docs/PLANNING.md) for detailed sprint breakdown.

---

## 🏗 Database Schema

Run this in Supabase SQL Editor:

```sql
-- See supabase_migration.sql for full schema
-- Includes: companies, profiles, trucks, filings, alerts, documents
-- With Row-Level Security (RLS) policies
```

Generate TypeScript types:

```bash
npx supabase gen types typescript --local > frontend/types/database.ts
```

---

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/amazing-feature`
2. Make your changes
3. Run tests: `npm test`
4. Commit: `git commit -m "Add amazing feature"`
5. Push: `git push origin feature/amazing-feature`
6. Open a Pull Request

---

## 📄 License

Proprietary - All rights reserved © 2025 PermitIQ Fleet

---

## 🆘 Support

- **Email:** support@permitiq.com
- **Documentation:** [docs/](docs/)
- **Supabase Dashboard:** https://supabase.com/dashboard

---

## 🎉 Why Supabase-Only?

**Speed:** Ship MVP in 10 weeks instead of 12
**Simplicity:** One codebase, one platform, one bill
**Power:** PostgreSQL + Auth + Storage + Realtime built-in
**Scale:** Auto-scales from 0 to millions of users
**Cost:** $25/month (free tier) → $25-100/month (pro)

---

## 📊 Architecture Decision

**Previous:** Next.js → FastAPI → Supabase PostgreSQL
**Now:** Next.js → Supabase (all-in-one)

**Why we changed:**
- ✅ Faster development (no backend API to build)
- ✅ Lower operational complexity (one platform)
- ✅ Built-in features (auth, real-time, storage)
- ✅ Better for MVP (iterate faster)

**When we'd add a backend:**
- Heavy data processing (millions of records)
- Complex ML pipelines
- Background jobs beyond what Edge Functions can do

For now, **Supabase handles everything we need.**

---

**Built with ❤️ for trucking fleets who deserve better compliance tools.**

**Status:** Sprint 1 Week 1 | **Version:** 2.0.0 | **Architecture:** Supabase-Only | **Last Updated:** October 6, 2025
