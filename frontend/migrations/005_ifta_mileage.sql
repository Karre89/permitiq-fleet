CREATE TABLE IF NOT EXISTS ifta_mileage (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  truck_id UUID REFERENCES trucks(id) ON DELETE SET NULL,
  quarter INTEGER NOT NULL CHECK (quarter BETWEEN 1 AND 4),
  year INTEGER NOT NULL,
  jurisdiction VARCHAR(2) NOT NULL,
  miles DECIMAL(12,2) DEFAULT 0,
  fuel_gallons DECIMAL(12,3) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(company_id, truck_id, quarter, year, jurisdiction)
);

-- RLS policies
ALTER TABLE ifta_mileage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own company IFTA data"
  ON ifta_mileage FOR SELECT
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can insert own company IFTA data"
  ON ifta_mileage FOR INSERT
  WITH CHECK (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can update own company IFTA data"
  ON ifta_mileage FOR UPDATE
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can delete own company IFTA data"
  ON ifta_mileage FOR DELETE
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
