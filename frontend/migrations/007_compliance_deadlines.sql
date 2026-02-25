-- Compliance Deadlines table
-- Tracks all recurring and one-time compliance deadlines per company
CREATE TABLE IF NOT EXISTS compliance_deadlines (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  deadline_type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  due_date DATE NOT NULL,
  recurrence VARCHAR(20) DEFAULT 'one_time' CHECK (recurrence IN ('quarterly', 'annual', 'biennial', 'one_time')),
  status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'due_soon', 'overdue', 'completed', 'dismissed')),
  truck_id UUID REFERENCES trucks(id) ON DELETE SET NULL,
  filing_id UUID REFERENCES filings(id) ON DELETE SET NULL,
  notified_30d BOOLEAN DEFAULT FALSE,
  notified_14d BOOLEAN DEFAULT FALSE,
  notified_7d BOOLEAN DEFAULT FALSE,
  notified_1d BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_deadlines_company_due ON compliance_deadlines(company_id, due_date);
CREATE INDEX IF NOT EXISTS idx_deadlines_status ON compliance_deadlines(status);
CREATE INDEX IF NOT EXISTS idx_deadlines_type ON compliance_deadlines(deadline_type);

-- RLS
ALTER TABLE compliance_deadlines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own company deadlines"
  ON compliance_deadlines FOR SELECT
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can insert own company deadlines"
  ON compliance_deadlines FOR INSERT
  WITH CHECK (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can update own company deadlines"
  ON compliance_deadlines FOR UPDATE
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can delete own company deadlines"
  ON compliance_deadlines FOR DELETE
  USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_compliance_deadlines_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_compliance_deadlines_updated_at
  BEFORE UPDATE ON compliance_deadlines
  FOR EACH ROW
  EXECUTE FUNCTION update_compliance_deadlines_updated_at();
