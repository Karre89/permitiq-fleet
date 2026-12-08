-- Migration 013: align the live leads table with migration 009 (2026-12-08)
--
-- The production leads table was created by hand in the dashboard
-- (2026-12-07) with email_one_sent_at / email_two_sent_at /
-- email_three_sent_at instead of 009's email1_sent_at / email2_sent_at /
-- email3_sent_at. The code (POST /api/leads, the lead-sequence cron) uses
-- 009's names, so its reads and updates of these columns fail.
--
-- Renames only where the hand-made name exists and the 009 name does not.
-- Safe to re-run; no data is changed.

DO $$
DECLARE
  pair text[];
BEGIN
  FOREACH pair SLICE 1 IN ARRAY ARRAY[
    ARRAY['email_one_sent_at',   'email1_sent_at'],
    ARRAY['email_two_sent_at',   'email2_sent_at'],
    ARRAY['email_three_sent_at', 'email3_sent_at']
  ] LOOP
    IF EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = 'public' AND table_name = 'leads' AND column_name = pair[1])
       AND NOT EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = 'public' AND table_name = 'leads' AND column_name = pair[2]) THEN
      EXECUTE format('ALTER TABLE public.leads RENAME COLUMN %I TO %I', pair[1], pair[2]);
    END IF;
  END LOOP;
END $$;

CREATE INDEX IF NOT EXISTS idx_leads_email ON public.leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_sequence ON public.leads(sequence_step, created_at);
