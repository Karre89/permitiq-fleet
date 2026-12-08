-- Migration 011: security lockdown (2026-12-07)
--
-- Live-DB state this fixes (verified read-only via the Supabase API):
--   * RLS was DISABLED on profiles, companies, trucks, filings, alerts,
--     drivers, documents. Their policies existed but were inert, so the
--     public anon key could read every row.
--   * A profiles SELECT policy queried profiles from inside itself
--     (infinite recursion once RLS is on; the likely reason RLS was
--     switched off).
--   * The profiles UPDATE policy let a user change ANY column of their own
--     row, including company_id and role: any signed-up user could attach
--     themselves to another company and make themselves admin.
--   * companies had no INSERT policy, so the browser-side "create company"
--     flow cannot work with RLS on.
--   * Trigger/helper functions had a mutable search_path; handle_new_user
--     (SECURITY DEFINER) was callable over /rest/v1/rpc by anon.
--
-- Safe to re-run.

BEGIN;

-- 1. Non-recursive helper: the caller's company. SECURITY DEFINER so it
--    reads profiles without re-entering profiles RLS.
CREATE OR REPLACE FUNCTION public.current_company_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT company_id FROM public.profiles WHERE id = auth.uid()
$$;
REVOKE ALL ON FUNCTION public.current_company_id() FROM public;
GRANT EXECUTE ON FUNCTION public.current_company_id() TO anon, authenticated;

-- 2. profiles: replace the recursive/overlapping policies.
DROP POLICY IF EXISTS "Users can view profiles in their company" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to view profiles in same
  company" ON public.profiles;
DROP POLICY IF EXISTS E'Allow users to view profiles in same\r\n  company' ON public.profiles;
DROP POLICY IF EXISTS "Allow users to view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_own_or_company" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;

CREATE POLICY "profiles_select_own_or_company" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR (company_id IS NOT NULL AND company_id = public.current_company_id()));
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Column-level privileges: users may only write their own name/phone/
-- notification settings. company_id and role change only through
-- create_company() below or the service role.
REVOKE INSERT, UPDATE ON public.profiles FROM anon, authenticated;
GRANT INSERT (id, email, full_name, phone) ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, notification_settings, updated_at) ON public.profiles TO authenticated;

-- 3. companies: creation goes through a function that also links the
--    caller as admin, and only when the caller has no company yet.
CREATE OR REPLACE FUNCTION public.create_company(company jsonb)
RETURNS public.companies
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  uid uuid := auth.uid();
  new_company public.companies;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not signed in' USING ERRCODE = '42501';
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = uid AND company_id IS NOT NULL) THEN
    RAISE EXCEPTION 'You already belong to a company' USING ERRCODE = '23505';
  END IF;
  IF coalesce(trim(company->>'name'), '') = '' THEN
    RAISE EXCEPTION 'Company name is required' USING ERRCODE = '23502';
  END IF;

  INSERT INTO public.companies (name, usdot_number, mc_number, address, city, state, zip_code, phone, email)
  VALUES (
    company->>'name',
    nullif(company->>'usdot_number', ''),
    nullif(company->>'mc_number', ''),
    nullif(company->>'address', ''),
    nullif(company->>'city', ''),
    nullif(company->>'state', ''),
    nullif(company->>'zip_code', ''),
    nullif(company->>'phone', ''),
    nullif(company->>'email', '')
  )
  RETURNING * INTO new_company;

  UPDATE public.profiles SET company_id = new_company.id, role = 'admin' WHERE id = uid;
  RETURN new_company;
END;
$$;
REVOKE ALL ON FUNCTION public.create_company(jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_company(jsonb) TO authenticated;

-- Existing sole members of a company become its admin, so the 5 existing
-- role='user' owners can still edit their own company once RLS is on.
UPDATE public.profiles p SET role = 'admin'
WHERE p.company_id IS NOT NULL
  AND coalesce(p.role, 'user') <> 'admin'
  AND (SELECT count(*) FROM public.profiles q WHERE q.company_id = p.company_id) = 1;

-- 4. Turn RLS on for every table whose policies were inert.
ALTER TABLE public.profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trucks    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.filings   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- 5. Function hardening (Supabase advisor findings).
ALTER FUNCTION public.handle_new_user() SET search_path = '';
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;

ALTER FUNCTION public.update_updated_at_column() SET search_path = '';
ALTER FUNCTION public.update_compliance_deadlines_updated_at() SET search_path = '';
ALTER FUNCTION public.update_filing_requests_updated_at() SET search_path = '';

COMMIT;
