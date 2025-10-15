# PermitIQ Fleet — Supabase Setup Guide

**Last Updated:** October 6, 2025
**Architecture:** Supabase-Only (Next.js + Supabase)

This guide will get you from zero to running the full PermitIQ Fleet app locally in **under 30 minutes**.

---

## Prerequisites

- **Node.js** 20+ ([download](https://nodejs.org/))
- **npm** or **pnpm**
- **Supabase Account** ([sign up free](https://supabase.com/))
- **Git**
- **Code Editor** (VS Code recommended)

---

## Step 1: Create Supabase Project (5 min)

### 1.1 Sign Up / Log In
1. Go to [supabase.com](https://supabase.com/)
2. Click "Start your project"
3. Sign in with GitHub (recommended)

### 1.2 Create New Project
1. Click "New Project"
2. **Organization:** Create new or select existing
3. **Project Name:** `permitiq-fleet`
4. **Database Password:** Generate strong password (save it!)
5. **Region:** Choose closest to you (e.g., `us-east-1`)
6. Click "Create new project"

**Wait 2-3 minutes** for project to provision.

### 1.3 Get API Keys
1. Go to **Settings** → **API**
2. Copy these values (you'll need them):
   - **Project URL:** `https://xxx.supabase.co`
   - **anon/public key:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ...`
   - **service_role key:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ...` (keep secret!)

---

## Step 2: Run Database Migration (5 min)

### 2.1 Open SQL Editor
1. In Supabase Dashboard, go to **SQL Editor**
2. Click "New query"

### 2.2 Run Migration Script
1. Open `supabase_migration.sql` from the project root
2. Copy entire contents
3. Paste into Supabase SQL Editor
4. Click "Run"

**Expected output:** "Success. No rows returned"

### 2.3 Verify Tables Created
1. Go to **Database** → **Tables**
2. You should see:
   - `companies`
   - `profiles`
   - `trucks`
   - `filings`
   - `alerts`

---

## Step 3: Enable Row-Level Security (2 min)

### 3.1 Check RLS is Enabled
1. Go to **Authentication** → **Policies**
2. Verify each table shows policies:
   - `companies`: 2 policies
   - `profiles`: 3 policies
   - `trucks`: 4 policies
   - `filings`: 4 policies
   - `alerts`: 2 policies

**If missing:** Re-run the migration SQL (it includes RLS policies).

---

## Step 4: Configure Authentication (3 min)

### 4.1 Enable Email Auth
1. Go to **Authentication** → **Providers**
2. **Email** should be enabled by default
3. Configure email templates (optional):
   - **Confirm signup:** Customize template
   - **Magic Link:** Customize template

### 4.2 Site URL (Important!)
1. Go to **Authentication** → **URL Configuration**
2. **Site URL:** `http://localhost:3000` (for development)
3. **Redirect URLs:** Add:
   - `http://localhost:3000/**`
   - `http://localhost:3000/auth/callback`

### 4.3 Disable Email Confirmation (Development Only)
1. Go to **Authentication** → **Email**
2. **Confirm email:** Toggle OFF (for faster testing)
3. **Don't forget to re-enable for production!**

---

## Step 5: Set Up Storage Buckets (3 min)

### 5.1 Create Buckets
1. Go to **Storage**
2. Click "New bucket"
3. Create these buckets:

| Bucket Name | Public | Description |
|-------------|--------|-------------|
| `truck-docs` | No | Insurance, registration, permits |
| `driver-docs` | No | Licenses, medical cards, MVRs |
| `receipts` | No | Filing receipts, confirmations |
| `company-logos` | Yes | Company branding (optional) |

### 5.2 Set Bucket Policies
For each **private bucket** (`truck-docs`, `driver-docs`, `receipts`):

1. Click bucket → **Policies**
2. Add policy:

```sql
-- Allow authenticated users to upload to their company folder
CREATE POLICY "Users can upload to company folder"
ON storage.objects FOR INSERT
WITH CHECK (
  auth.role() = 'authenticated' AND
  (storage.foldername(name))[1] = (
    SELECT company_id::text
    FROM profiles
    WHERE id = auth.uid()
  )
);

-- Allow users to read files from their company
CREATE POLICY "Users can read company files"
ON storage.objects FOR SELECT
USING (
  auth.role() = 'authenticated' AND
  (storage.foldername(name))[1] = (
    SELECT company_id::text
    FROM profiles
    WHERE id = auth.uid()
  )
);
```

---

## Step 6: Clone & Install Project (5 min)

### 6.1 Clone Repository
```bash
git clone https://github.com/your-org/permitiq-fleet.git
cd permitiq-fleet/frontend
```

### 6.2 Install Dependencies
```bash
npm install
```

**Packages installed:** ~500 MB (React, Next.js, Supabase, shadcn/ui, etc.)

---

## Step 7: Configure Environment Variables (3 min)

### 7.1 Create `.env.local`
```bash
cd frontend
cp .env.example .env.local
```

### 7.2 Edit `.env.local`
Open in editor and fill in:

```bash
# Supabase (from Step 1.3)
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (secret!)

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_ENV=development

# Stripe (leave blank for now)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# AI (get from Anthropic Console - optional for now)
ANTHROPIC_API_KEY=

# Email (get from SendGrid - optional for now)
SENDGRID_API_KEY=
```

**Save file.**

---

## Step 8: Run Development Server (1 min)

```bash
npm run dev
```

**Expected output:**
```
> permitiq-fleet-frontend@0.1.0 dev
> next dev

   ▲ Next.js 14.2.15
   - Local:        http://localhost:3000
   - Environments: .env.local

 ✓ Ready in 2.1s
```

---

## Step 9: Test the App (5 min)

### 9.1 Open Browser
Go to http://localhost:3000

**You should see:** Landing page with "PermitIQ Fleet" header

### 9.2 Register New User
1. Click "Start Free Trial" or go to `/register`
2. Enter:
   - Email: `test@example.com`
   - Password: `password123`
   - Full Name: `Test User`
3. Click "Sign Up"

**If email confirmation disabled (Step 4.3):**
- You'll be logged in immediately
- Redirected to `/dashboard`

**If email confirmation enabled:**
- Check your email for confirmation link
- Click link → redirected to `/dashboard`

### 9.3 Check Supabase Dashboard
1. Go to **Authentication** → **Users**
2. You should see your new user

---

## Step 10: Seed Test Data (Optional, 3 min)

### 10.1 Run Seed Script
1. Go to Supabase **SQL Editor**
2. Open `setup_test_data.sql` from project root
3. **Important:** Update user IDs first:

```sql
-- Get your user ID from Auth > Users
-- Replace 'YOUR_USER_ID' with actual UUID
```

4. Run script

**Result:** Sample companies, trucks, filings added.

### 10.2 Verify in App
1. Refresh dashboard
2. You should see:
   - Company profile populated
   - Sample trucks listed
   - Upcoming filings in timeline

---

## ✅ Verification Checklist

- [ ] Supabase project created
- [ ] Database tables created (companies, profiles, trucks, filings, alerts)
- [ ] RLS policies enabled
- [ ] Storage buckets created (truck-docs, driver-docs, receipts)
- [ ] Auth configured (email enabled, site URL set)
- [ ] Environment variables set in `.env.local`
- [ ] `npm install` completed
- [ ] `npm run dev` running
- [ ] Can register new user
- [ ] Dashboard loads without errors
- [ ] Test data seeded (optional)

---

## 🐛 Troubleshooting

### Issue: "Invalid API key"
**Solution:** Double-check `.env.local` has correct `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Issue: "Failed to fetch"
**Solution:** Verify `NEXT_PUBLIC_SUPABASE_URL` is correct (no trailing slash)

### Issue: "Row-level security policy violation"
**Solution:**
1. Check user is logged in
2. Verify RLS policies were created (re-run migration SQL)

### Issue: "User not found after registration"
**Solution:** Check Supabase **Auth** → **Users** to confirm user exists

### Issue: "Can't upload files"
**Solution:** Verify storage bucket policies are set (Step 5.2)

---

## 🚀 Next Steps

Now that your environment is set up:

1. **Read** [docs/PLANNING.md](PLANNING.md) for Sprint 1 tasks
2. **Start coding** — Week 1 focus: Supabase Auth integration
3. **Join daily standup** (if team project)

---

## 📚 Supabase Resources

- **Official Docs:** https://supabase.com/docs
- **Next.js Guide:** https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
- **Auth Guide:** https://supabase.com/docs/guides/auth
- **Storage Guide:** https://supabase.com/docs/guides/storage
- **RLS Policies:** https://supabase.com/docs/guides/auth/row-level-security

---

## 🔐 Security Best Practices

### For Development
- ✅ Use `.env.local` (never commit to Git)
- ✅ Disable email confirmation for faster testing
- ✅ Use `anon` key in frontend (public)
- ⚠️ Never expose `service_role` key in frontend

### For Production
- ✅ Enable email confirmation
- ✅ Set up custom SMTP (SendGrid)
- ✅ Add production URL to redirect URLs
- ✅ Enable 2FA for Supabase dashboard
- ✅ Rotate keys if exposed

---

## 💰 Supabase Pricing

### Free Tier (Perfect for Development)
- **Database:** 500 MB
- **Storage:** 1 GB
- **Auth:** Unlimited users
- **Bandwidth:** 2 GB/month
- **Edge Functions:** 500K invocations/month

### Pro Tier ($25/month, needed at ~100 users)
- **Database:** 8 GB (expandable)
- **Storage:** 100 GB
- **Bandwidth:** 50 GB/month
- **Daily backups**
- **Priority support**

**Upgrade when:** You hit 500 MB database or 1 GB storage.

---

**Setup complete!** You're ready to build. 🚀

**Questions?** Check [docs/CLAUDE.md](CLAUDE.md) for AI prompts to speed up development.
