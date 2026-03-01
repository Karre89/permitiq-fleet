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
