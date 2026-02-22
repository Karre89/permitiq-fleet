-- PermitIQ Fleet - Full Upgrade Migration
-- Run this in Supabase SQL Editor after deploying the new code
-- This adds notification settings, fixes RLS, and prepares for Stripe billing

-- 1. Add notification_settings JSONB column to profiles
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS notification_settings JSONB DEFAULT '{
  "emailNotifications": true,
  "smsNotifications": false,
  "filingReminders": true,
  "expirationAlerts": true,
  "weeklyReports": true
}'::jsonb;

-- 2. Add subscription fields to companies (if not already present)
-- These may already exist from the initial schema
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'companies' AND column_name = 'subscription_tier') THEN
    ALTER TABLE companies ADD COLUMN subscription_tier VARCHAR(20) DEFAULT 'starter';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'companies' AND column_name = 'subscription_status') THEN
    ALTER TABLE companies ADD COLUMN subscription_status VARCHAR(20) DEFAULT 'active';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'companies' AND column_name = 'stripe_customer_id') THEN
    ALTER TABLE companies ADD COLUMN stripe_customer_id VARCHAR(255);
  END IF;
END $$;

-- 3. Add index on stripe_customer_id for webhook lookups
CREATE INDEX IF NOT EXISTS idx_companies_stripe_customer_id ON companies(stripe_customer_id);

-- 4. Fix duplicate INSERT policy on alerts (if it's missing)
-- Allow users to insert alerts for their own company
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'alerts' AND policyname = 'Users can insert alerts in their company'
  ) THEN
    CREATE POLICY "Users can insert alerts in their company"
      ON alerts FOR INSERT
      WITH CHECK (company_id IN (
        SELECT company_id FROM profiles WHERE id = auth.uid()
      ));
  END IF;
END $$;

-- 5. Allow service role to bypass RLS for webhook operations
-- (Service role already bypasses RLS by default in Supabase, but be explicit)

-- 6. Add filing amount field for IFTA calculations
ALTER TABLE filings
ADD COLUMN IF NOT EXISTS amount_cents INTEGER DEFAULT 0;

-- 7. Add document description field
ALTER TABLE documents
ADD COLUMN IF NOT EXISTS description TEXT;

-- Done! Verify with: SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'notification_settings';
