-- Migration: Add notification_settings JSONB column to profiles
-- Run this in Supabase SQL Editor after deploying

-- Add settings column with sensible defaults
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS notification_settings JSONB DEFAULT '{
  "emailNotifications": true,
  "smsNotifications": false,
  "filingReminders": true,
  "expirationAlerts": true,
  "weeklyReports": true
}'::jsonb;

-- Allow users to update their own notification_settings
-- (Existing RLS policy "Users can update their own profile" already covers this
--  since it allows UPDATE on profiles WHERE id = auth.uid())
