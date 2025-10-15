# PermitIQ Fleet — Your Next Steps (This Week)

**Architecture Pivot:** FastAPI → Supabase-Only ✅ **COMPLETE**
**Current Status:** Ready to code Sprint 1
**Timeline:** 10 weeks to MVP (was 12 weeks)
**This Week:** Sprint 1, Week 1 — Supabase Auth Integration

---

## ✅ What Just Happened

1. ✅ **Archived FastAPI backend** → `_archived_backend/` (safe to reference, won't use)
2. ✅ **Updated all docs** to reflect Supabase-only architecture
3. ✅ **Created setup guide** → `docs/SETUP.md` (follow this to configure Supabase)
4. ✅ **Simplified tech stack** → One codebase (Next.js + Supabase)

**You're now 2 weeks ahead of schedule!** 🚀

---

## 📋 This Week's Goals (Oct 7–13, 2025)

**Main Objective:** Get Supabase Auth working end-to-end

### Success Criteria
- [ ] User can register with email/password
- [ ] User can log in
- [ ] Dashboard only accessible when logged in
- [ ] User profile created automatically
- [ ] Company creation flow works
- [ ] RLS policies tested (users can't see other companies)

---

## 📅 Day-by-Day Plan

### **Monday, Oct 7 — Environment Setup (3 hours)**

#### Morning
- [ ] **Follow `docs/SETUP.md`** (Steps 1-10)
  - Create Supabase project
  - Run database migration
  - Configure auth
  - Set up storage buckets
  - Install frontend dependencies
  - Configure `.env.local`

**Expected result:** `npm run dev` works, landing page loads

#### Afternoon
- [ ] **Update Supabase client configuration**
  - Open `frontend/lib/supabase.ts`
  - Verify it's using new env vars
  - Test connection (try a simple query)

**Code to add/verify:**
```typescript
// frontend/lib/supabase/client.ts
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export const supabase = createClientComponentClient()
```

**Test:** Add this to a page, should log your Supabase URL:
```typescript
console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)
```

---

### **Tuesday, Oct 8 — Registration Flow (4 hours)**

#### Task 1: Update Register Page
- [ ] Open `frontend/app/(auth)/register/page.tsx`
- [ ] Wire up form to Supabase Auth
- [ ] Add error handling

**Code example:**
```typescript
const handleRegister = async (data: { email: string; password: string; full_name: string }) => {
  const { data: authData, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        full_name: data.full_name
      }
    }
  })

  if (error) {
    toast.error(error.message)
    return
  }

  // Redirect to dashboard
  router.push('/dashboard')
}
```

#### Task 2: Test Registration
- [ ] Fill out form
- [ ] Check Supabase Dashboard → Auth → Users (should see new user)
- [ ] Check `profiles` table (should auto-create profile via trigger)

**If trigger doesn't work:** You need to add it (it's in `supabase_migration.sql` — re-run if needed)

---

### **Wednesday, Oct 9 — Login Flow (4 hours)**

#### Task 1: Update Login Page
- [ ] Open `frontend/app/(auth)/login/page.tsx`
- [ ] Wire up form to Supabase Auth
- [ ] Add "Forgot password" link (optional)

**Code example:**
```typescript
const handleLogin = async (data: { email: string; password: string }) => {
  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email: data.email,
    password: data.password
  })

  if (error) {
    toast.error(error.message)
    return
  }

  router.push('/dashboard')
}
```

#### Task 2: Add Logout
- [ ] Add logout button to dashboard header
- [ ] Call `supabase.auth.signOut()`
- [ ] Redirect to `/login`

---

### **Thursday, Oct 10 — Protected Routes (5 hours)**

#### Task 1: Create Auth Context
- [ ] Update `frontend/lib/auth-context.tsx`
- [ ] Use `useUser()` hook from Supabase

**Code example:**
```typescript
'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from './supabase/client'

const AuthContext = createContext<{
  user: User | null
  loading: boolean
}>({
  user: null,
  loading: true
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
```

#### Task 2: Wrap App with Provider
- [ ] Open `frontend/app/layout.tsx`
- [ ] Add `<AuthProvider>` wrapper

#### Task 3: Protect Dashboard
- [ ] Open `frontend/app/dashboard/layout.tsx`
- [ ] Add redirect if not authenticated

**Code example:**
```typescript
'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return <div>Loading...</div> // Or a nice loading spinner
  }

  if (!user) {
    return null // Will redirect
  }

  return <div>{children}</div>
}
```

---

### **Friday, Oct 11 — Company Setup & Testing (4 hours)**

#### Task 1: Company Creation Flow
When a user registers, they need a company profile.

**Option A:** Ask during registration
**Option B:** Redirect to company setup after first login

**Implement Option B** (cleaner):

1. Check if user has `company_id` in profile
2. If null, redirect to `/dashboard/company/setup`
3. Create form to add company details (USDOT, name, address)
4. Save to `companies` table
5. Update user's `profile.company_id`

#### Task 2: Test RLS Policies
1. Create two users
2. Create different companies for each
3. Verify User A can't see User B's trucks/filings

**Test query:**
```typescript
// Should only return YOUR company
const { data: companies } = await supabase
  .from('companies')
  .select('*')
```

#### Task 3: Deploy to Vercel (Staging)
- [ ] Push to GitHub
- [ ] Connect repo to Vercel
- [ ] Add environment variables in Vercel dashboard
- [ ] Deploy
- [ ] Test on live URL

---

## 🎯 End-of-Week Demo

**Friday 3 PM:** Show working features:
1. ✅ User can register
2. ✅ User can log in
3. ✅ Dashboard protected (redirects if not logged in)
4. ✅ Company profile created
5. ✅ RLS works (can't see other companies)

---

## 📊 Progress Tracking

Update `docs/STATUS.md` daily with:
- What you completed
- What's blocked
- Next priorities

---

## 🐛 Common Issues You Might Hit

### 1. "Invalid JWT"
**Cause:** Wrong `NEXT_PUBLIC_SUPABASE_ANON_KEY`
**Fix:** Re-copy from Supabase Dashboard → Settings → API

### 2. "Can't read profiles table"
**Cause:** RLS policy blocking you
**Fix:** Re-run `supabase_migration.sql` (includes RLS policies)

### 3. "User profile not created"
**Cause:** Trigger `handle_new_user()` not working
**Fix:** Check Supabase → Database → Triggers (should see `on_auth_user_created`)

### 4. "CORS error"
**Cause:** Supabase expects requests from allowed domain
**Fix:** Add `http://localhost:3000` to Supabase → Authentication → URL Configuration

---

## 📚 Resources for This Week

### Supabase Docs
- [Auth with Next.js](https://supabase.com/docs/guides/auth/auth-helpers/nextjs)
- [Row-Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Client-Side Auth](https://supabase.com/docs/guides/auth/auth-helpers/nextjs-client)

### Code Examples
- [Next.js + Supabase Starter](https://github.com/vercel/next.js/tree/canary/examples/with-supabase)
- [Auth Helpers](https://github.com/supabase/auth-helpers)

---

## 🚀 Week 2 Preview

Once auth is working, Week 2 will focus on:
1. Company CRUD (add/edit company details)
2. Truck CRUD (add/edit/delete trucks)
3. Filing list page (view all filings)
4. Basic timeline widget (next 5 deadlines)

**You'll have full CRUD operations by end of Week 2!**

---

## ✅ Checklist for Monday Morning

Before you start coding:
- [ ] Read this file completely
- [ ] Follow `docs/SETUP.md` to configure Supabase
- [ ] Verify `npm run dev` works
- [ ] Open Supabase Dashboard in browser (keep it open)
- [ ] Have `docs/CLAUDE.md` open (for AI prompts if you get stuck)

---

## 💬 Questions?

**Stuck on something?**
1. Check `docs/SETUP.md` troubleshooting section
2. Check Supabase docs (linked above)
3. Use Claude Code with prompts from `docs/CLAUDE.md`
4. Check `_archived_backend/` for reference (old models/schemas)

---

**You've got this!** 🎉

The hard decision (FastAPI vs Supabase) is done. Now it's execution time. By next Friday, you'll have working auth and be ready to build features.

**Next Review:** Friday, Oct 13, 2025 (End of Week 1 Demo)
