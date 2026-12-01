-- Migration 009: Leads — checklist lead-magnet captures
-- Run this in Supabase SQL Editor
--
-- Captures come from POST /api/leads (service role). The 3-email
-- follow-up sequence is driven by /api/cron/lead-sequence, which reads
-- sequence_step + the per-email sent timestamps. RLS is enabled with no
-- public policies: the table is only reachable through the service role
-- in API routes, never from the browser.

CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  source TEXT,
  checklist_requested BOOLEAN NOT NULL DEFAULT TRUE,
  sequence_step INTEGER NOT NULL DEFAULT 0,
  email1_sent_at TIMESTAMPTZ,
  email2_sent_at TIMESTAMPTZ,
  email3_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_leads_email ON leads(email);
CREATE INDEX idx_leads_sequence ON leads(sequence_step, created_at);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
