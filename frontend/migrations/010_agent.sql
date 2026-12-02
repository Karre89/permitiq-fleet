-- Migration 010: Compliance Agent (round five)
-- Run this in Supabase SQL Editor
--
-- Adds the agent's working state:
--   filing_jobs    — one row per (company, filing type, period): the
--                    agent's state machine for a single filing, from
--                    upcoming -> data_needed -> drafted/flagged ->
--                    awaiting_approval -> approved -> submitted ->
--                    confirmed, with escalated as the dead-end state a
--                    human must pick up.
--   agent_events   — append-only activity feed: everything the agent
--                    (or a human acting on a job) did, per job.
--   agent_settings — per-company agent settings. approval_mode 'all'
--                    (default, v1) requires human approval for every
--                    filing; 'flagged_only' lets clean drafts
--                    auto-advance to approved.
--
-- Tenancy + RLS follow the existing pattern (005/007): company_id
-- references companies(id), and policies scope rows to the company on
-- the caller's profile. The agent runner (/api/cron/agent-run) uses
-- the service role and bypasses RLS, like the other crons.

CREATE TABLE IF NOT EXISTS filing_jobs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  truck_id UUID REFERENCES trucks(id) ON DELETE SET NULL,
  deadline_id UUID REFERENCES compliance_deadlines(id) ON DELETE SET NULL,
  filing_type TEXT NOT NULL CHECK (filing_type IN ('IFTA', 'IRP', 'FORM_2290', 'UCR', 'MCS_150', 'BOC_3')),
  period TEXT NOT NULL,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN (
    'upcoming', 'data_needed', 'drafted', 'flagged', 'awaiting_approval',
    'approved', 'submitted', 'confirmed', 'escalated'
  )),
  draft_payload JSONB,
  flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  asks_count INTEGER NOT NULL DEFAULT 0,
  last_ask_at TIMESTAMPTZ,
  confirmation_ref TEXT,
  submitted_at TIMESTAMPTZ,
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (company_id, filing_type, period)
);

CREATE INDEX IF NOT EXISTS idx_filing_jobs_company_status ON filing_jobs(company_id, status);
CREATE INDEX IF NOT EXISTS idx_filing_jobs_due_date ON filing_jobs(due_date);

CREATE TABLE IF NOT EXISTS agent_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID REFERENCES filing_jobs(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_events_company_created ON agent_events(company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_events_job_created ON agent_events(job_id, created_at DESC);

CREATE TABLE IF NOT EXISTS agent_settings (
  company_id UUID PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
  approval_mode TEXT NOT NULL DEFAULT 'all' CHECK (approval_mode IN ('all', 'flagged_only')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE filing_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own company filing jobs"
  ON filing_jobs FOR SELECT
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can insert own company filing jobs"
  ON filing_jobs FOR INSERT
  WITH CHECK (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can update own company filing jobs"
  ON filing_jobs FOR UPDATE
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can delete own company filing jobs"
  ON filing_jobs FOR DELETE
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can view own company agent events"
  ON agent_events FOR SELECT
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can insert own company agent events"
  ON agent_events FOR INSERT
  WITH CHECK (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can view own company agent settings"
  ON agent_settings FOR SELECT
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can insert own company agent settings"
  ON agent_settings FOR INSERT
  WITH CHECK (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can update own company agent settings"
  ON agent_settings FOR UPDATE
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

-- Auto-update updated_at (same pattern as migration 007)
CREATE OR REPLACE FUNCTION update_agent_tables_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_filing_jobs_updated_at
  BEFORE UPDATE ON filing_jobs
  FOR EACH ROW
  EXECUTE FUNCTION update_agent_tables_updated_at();

CREATE TRIGGER trigger_update_agent_settings_updated_at
  BEFORE UPDATE ON agent_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_agent_tables_updated_at();
