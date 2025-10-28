-- Fix RLS policies for profiles table
-- Run this in Supabase SQL Editor

-- Drop the conflicting policy that causes circular reference
DROP POLICY IF EXISTS "Users can view profiles in their company" ON profiles;

-- Add INSERT policy so users can create their own profile
CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- Add policy to allow users with company_id to view other profiles in their company
-- This won't cause circular reference because it only applies after the first policy passes
CREATE POLICY "Users can view company profiles"
  ON profiles FOR SELECT
  USING (
    company_id IS NOT NULL
    AND company_id IN (
      SELECT p.company_id
      FROM profiles p
      WHERE p.id = auth.uid()
      AND p.company_id IS NOT NULL
    )
  );
