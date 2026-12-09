-- Migration 015: FMCSA carrier snapshots (2026-12-09)
--
-- fmcsa_snapshots: one row per FMCSA QCMobile lookup the agent makes for a
-- company's USDOT number (at most one fetch per company per 7 days; see
-- lib/fmcsa.ts FMCSA_REFRESH_DAYS). Keeps the raw FMCSA record plus the
-- parsed fields the agent rules use (lib/agent/fmcsa-rules.ts).
--
-- Written only by the agent cron with the service role. Customers can read
-- their own company's snapshots (same company scope as migration 011,
-- public.current_company_id()). No INSERT / UPDATE / DELETE policy, so
-- anon and authenticated cannot write.
--
-- The agent runs safely before this migration: it detects the missing
-- table, skips the FMCSA step and reports it in the run summary.
--
-- Safe to re-run.

BEGIN;

CREATE TABLE IF NOT EXISTS public.fmcsa_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  usdot TEXT NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- false when FMCSA had no record for the USDOT number (error = 'not_found')
  ok BOOLEAN NOT NULL DEFAULT true,
  error TEXT,
  raw JSONB,
  legal_name TEXT,
  dba_name TEXT,
  usdot_status TEXT CHECK (usdot_status IN ('active', 'inactive')),
  allowed_to_operate BOOLEAN,
  common_authority TEXT CHECK (common_authority IN ('active', 'inactive', 'none')),
  contract_authority TEXT CHECK (contract_authority IN ('active', 'inactive', 'none')),
  broker_authority TEXT CHECK (broker_authority IN ('active', 'inactive', 'none')),
  carrier_operation TEXT CHECK (carrier_operation IN ('interstate', 'intrastate_hm', 'intrastate_non_hm')),
  carrier_operation_desc TEXT,
  power_units INTEGER,
  drivers INTEGER,
  mcs150_date DATE,
  mcs150_mileage_year INTEGER,
  mcs150_outdated BOOLEAN,
  phy_street TEXT,
  phy_city TEXT,
  phy_state TEXT,
  phy_zip TEXT,
  -- Company-level flags raised from this snapshot (authority, UCR scope).
  flags JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_fmcsa_snapshots_company_fetched
  ON public.fmcsa_snapshots(company_id, fetched_at DESC);

ALTER TABLE public.fmcsa_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "fmcsa_snapshots_select_own_company" ON public.fmcsa_snapshots;
CREATE POLICY "fmcsa_snapshots_select_own_company" ON public.fmcsa_snapshots
  FOR SELECT TO authenticated
  USING (company_id = public.current_company_id());

REVOKE INSERT, UPDATE, DELETE ON public.fmcsa_snapshots FROM anon, authenticated;

COMMIT;

-- Check: RLS on, one SELECT policy.
-- SELECT relrowsecurity FROM pg_class WHERE oid = 'public.fmcsa_snapshots'::regclass;
-- SELECT policyname, cmd FROM pg_policies WHERE tablename = 'fmcsa_snapshots';

-- Rollback (run by hand only if this migration must be undone; deletes
-- all stored snapshots, which the agent re-fetches on its next run):
-- BEGIN;
-- DROP TABLE IF EXISTS public.fmcsa_snapshots;
-- COMMIT;
