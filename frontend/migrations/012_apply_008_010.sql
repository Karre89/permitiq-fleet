-- Migration 012: apply 008 + 010 to production, after 011 (2026-12-07)
--
-- Live-DB state (verified read-only):
--   * 008 tables (driver_qualifications, insurance_policies,
--     vehicle_inspections) do not exist; the DQF/insurance/inspection
--     pages have nothing to read or write.
--   * A pre-existing, out-of-repo filing_jobs table (no draft_payload,
--     flags, asks_count, ... columns; 0 rows; policies USING (true) for
--     every signed-in user) made 010's CREATE TABLE IF NOT EXISTS a no-op,
--     and agent_events / agent_settings were never created.
-- This drops that old empty filing_jobs (guarded: aborts if it holds
-- rows), then runs 008 and 010 verbatim, then hardening.
-- One transaction: all of it applies or none of it does.

BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'filing_jobs')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'filing_jobs' AND column_name = 'draft_payload')
  THEN
    IF (SELECT count(*) FROM public.filing_jobs) > 0 THEN
      RAISE EXCEPTION 'Old filing_jobs has rows; not dropping. Inspect before migrating.';
    END IF;
    DROP TABLE public.filing_jobs;
  END IF;
END $$;

-- ===== 008 (verbatim from 008_dqf_insurance_inspections.sql) =====
-- Migration 008: Driver Qualification Files, Insurance Policies, Vehicle Inspections
-- Run this in Supabase SQL Editor

-- Driver Qualification Files (DQF)
CREATE TABLE driver_qualifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN (
    'employment_application', 'mvr', 'medical_certificate', 'road_test',
    'cdl_copy', 'previous_employer_verification', 'drug_alcohol_test',
    'annual_driving_review', 'other'
  )),
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'current' CHECK (status IN ('current', 'expiring_soon', 'expired', 'missing')),
  issue_date DATE,
  expiration_date DATE,
  document_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insurance Policies
CREATE TABLE insurance_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  policy_type TEXT NOT NULL CHECK (policy_type IN (
    'liability', 'cargo', 'physical_damage', 'bobtail',
    'non_trucking_liability', 'umbrella', 'workers_comp', 'other'
  )),
  policy_number TEXT NOT NULL,
  carrier_name TEXT NOT NULL,
  agent_name TEXT,
  agent_phone TEXT,
  agent_email TEXT,
  coverage_amount INTEGER,
  premium_amount INTEGER,
  effective_date DATE NOT NULL,
  expiration_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expiring_soon', 'expired', 'cancelled')),
  document_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vehicle Inspections
CREATE TABLE vehicle_inspections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  truck_id UUID NOT NULL REFERENCES trucks(id) ON DELETE CASCADE,
  inspection_type TEXT NOT NULL CHECK (inspection_type IN (
    'annual_dot', 'pre_trip', 'post_trip', 'roadside', 'other'
  )),
  inspection_date DATE NOT NULL,
  next_due_date DATE,
  result TEXT NOT NULL DEFAULT 'pass' CHECK (result IN ('pass', 'fail', 'conditional')),
  inspector_name TEXT,
  inspector_number TEXT,
  location TEXT,
  defects_found TEXT,
  defects_corrected BOOLEAN DEFAULT false,
  document_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE driver_qualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_inspections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own company DQFs" ON driver_qualifications
  FOR SELECT USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert own company DQFs" ON driver_qualifications
  FOR INSERT WITH CHECK (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Users can update own company DQFs" ON driver_qualifications
  FOR UPDATE USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Users can delete own company DQFs" ON driver_qualifications
  FOR DELETE USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can view own company insurance" ON insurance_policies
  FOR SELECT USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert own company insurance" ON insurance_policies
  FOR INSERT WITH CHECK (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Users can update own company insurance" ON insurance_policies
  FOR UPDATE USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Users can delete own company insurance" ON insurance_policies
  FOR DELETE USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can view own company inspections" ON vehicle_inspections
  FOR SELECT USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert own company inspections" ON vehicle_inspections
  FOR INSERT WITH CHECK (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Users can update own company inspections" ON vehicle_inspections
  FOR UPDATE USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Users can delete own company inspections" ON vehicle_inspections
  FOR DELETE USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

-- Indexes
CREATE INDEX idx_dqf_company ON driver_qualifications(company_id);
CREATE INDEX idx_dqf_driver ON driver_qualifications(driver_id);
CREATE INDEX idx_dqf_expiration ON driver_qualifications(expiration_date);
CREATE INDEX idx_insurance_company ON insurance_policies(company_id);
CREATE INDEX idx_insurance_expiration ON insurance_policies(expiration_date);
CREATE INDEX idx_inspections_company ON vehicle_inspections(company_id);
CREATE INDEX idx_inspections_truck ON vehicle_inspections(truck_id);
CREATE INDEX idx_inspections_next_due ON vehicle_inspections(next_due_date);

-- Auto-update triggers
CREATE TRIGGER update_dqf_updated_at BEFORE UPDATE ON driver_qualifications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_insurance_updated_at BEFORE UPDATE ON insurance_policies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_inspections_updated_at BEFORE UPDATE ON vehicle_inspections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ===== 010 (verbatim from 010_agent.sql) =====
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


-- ===== Hardening =====
ALTER FUNCTION public.update_agent_tables_updated_at() SET search_path = '';
-- Policies call current_company_id() only for signed-in users.
REVOKE EXECUTE ON FUNCTION public.current_company_id() FROM anon;

COMMIT;
