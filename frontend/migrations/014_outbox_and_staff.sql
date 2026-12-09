-- Migration 014: email outbox (owner approves each automated email) and
-- the staff list that gates internal pages (2026-12-08)
--
-- staff_members: PermitIQ staff, listed explicitly (filing-desk spec,
-- decision D3). Not derived from profiles.role, which means "admin of a
-- customer company". Read only by server routes with the service role.
--
-- outbound_emails: automated customer email waits here as a draft until a
-- staff member approves it in /staff/outbox. Read and written only by
-- server routes with the service role.
--
-- Safe to re-run.

BEGIN;

CREATE TABLE IF NOT EXISTS public.staff_members (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  added_by TEXT
);
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;
-- No policies: anon and authenticated cannot read or write this table.

-- First staff member (D3, decided 2026-12-08).
INSERT INTO public.staff_members (user_id, added_by)
SELECT id, 'migration 014' FROM auth.users WHERE lower(email) = 'kaysearre18@gmail.com'
ON CONFLICT (user_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.outbound_emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind TEXT NOT NULL CHECK (kind IN ('agent', 'marketing', 'outreach')),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  job_id UUID REFERENCES public.filing_jobs(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  html TEXT NOT NULL,
  text_body TEXT NOT NULL,
  -- What sending this email means for the rest of the system, e.g.
  -- {"type":"data_request","ask_number":1} or
  -- {"type":"lead_sequence","step":2}. Applied when it is sent.
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- One draft per logical email, so a daily run cannot queue duplicates.
  dedupe_key TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'sent', 'rejected', 'failed')),
  created_by TEXT NOT NULL DEFAULT 'agent',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  edited BOOLEAN NOT NULL DEFAULT false,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  review_note TEXT,
  sent_at TIMESTAMPTZ,
  provider_id TEXT,
  error TEXT
);
CREATE INDEX IF NOT EXISTS idx_outbound_emails_status ON public.outbound_emails(status, created_at);
CREATE INDEX IF NOT EXISTS idx_outbound_emails_company ON public.outbound_emails(company_id);
ALTER TABLE public.outbound_emails ENABLE ROW LEVEL SECURITY;
-- No policies: service role only.

COMMIT;

-- Check: should return one row (the first staff member).
SELECT s.user_id, u.email FROM public.staff_members s JOIN auth.users u ON u.id = s.user_id;
