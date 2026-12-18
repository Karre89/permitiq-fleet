import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Production builds fail in next.config.js when these are missing. Preview
// builds may not have them (they are set for Production only), so log
// instead of throwing: public pages still build and render, and any
// Supabase call fails visibly with this message.
if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    'Missing Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY). Sign-in and data will not work in this build.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://missing-supabase-env.invalid',
  supabaseAnonKey || 'missing-anon-key',
  {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  },
});

// Database types
export type Company = {
  id: string;
  usdot_number: string;
  mc_number?: string;
  name: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  phone?: string;
  email?: string;
  subscription_tier?: string;
  subscription_status?: string;
  stripe_customer_id?: string;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  email: string;
  full_name?: string;
  phone?: string;
  role: string;
  company_id?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Truck = {
  id: string;
  company_id: string;
  vin: string;
  license_plate: string;
  state: string;
  year: number;
  make: string;
  model: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type Filing = {
  id: string;
  company_id: string;
  truck_id?: string;
  filing_type: string;
  filing_date: string;
  expiration_date: string;
  status: string;
  amount?: number;
  amount_cents?: number;
  confirmation_number?: string;
  document_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
};

export type Alert = {
  id: string;
  company_id: string;
  filing_id?: string;
  alert_type: string;
  priority: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export type Driver = {
  id: string;
  company_id: string;
  name: string;
  license_number: string;
  email?: string;
  phone?: string;
  hire_date: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type Document = {
  id: string;
  company_id: string;
  truck_id?: string;
  driver_id?: string;
  file_url: string;
  file_name: string;
  file_type: string;
  expiration_date?: string;
  created_at: string;
  updated_at: string;
};

export type Integration = {
  id: string;
  company_id: string;
  provider: string;
  api_token: string;
  is_active: boolean;
  last_synced_at?: string;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type IftaMileage = {
  id: string;
  company_id: string;
  truck_id?: string;
  quarter: number;
  year: number;
  jurisdiction: string;
  miles: number;
  fuel_gallons: number;
  created_at: string;
  updated_at: string;
};

export type Lead = {
  id: string;
  email: string;
  source?: string;
  checklist_requested: boolean;
  sequence_step: number;
  email1_sent_at?: string;
  email2_sent_at?: string;
  email3_sent_at?: string;
  created_at: string;
  updated_at: string;
};

export type ComplianceDeadline = {
  id: string;
  company_id: string;
  deadline_type: string;
  title: string;
  description?: string;
  due_date: string;
  recurrence: string;
  status: string;
  truck_id?: string;
  filing_id?: string;
  notified_30d: boolean;
  notified_14d: boolean;
  notified_7d: boolean;
  notified_1d: boolean;
  completed_at?: string;
  created_at: string;
  updated_at: string;
};

export type FilingJobStatus =
  | "upcoming"
  | "data_needed"
  | "drafted"
  | "flagged"
  | "awaiting_approval"
  | "approved"
  | "submitted"
  | "confirmed"
  | "escalated";

export type FilingJobType =
  | "IFTA"
  | "IRP"
  | "FORM_2290"
  | "UCR"
  | "MCS_150"
  | "BOC_3";

export type AgentFlag = {
  kind: string;
  message: string;
  severity: "low" | "medium" | "high";
  created_at: string;
  resolved_at: string | null;
};

export type FilingJob = {
  id: string;
  company_id: string;
  truck_id?: string | null;
  deadline_id?: string | null;
  filing_type: FilingJobType;
  period: string;
  due_date: string;
  status: FilingJobStatus;
  draft_payload?: Record<string, unknown> | null;
  flags: AgentFlag[];
  asks_count: number;
  last_ask_at?: string | null;
  confirmation_ref?: string | null;
  submitted_at?: string | null;
  confirmed_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type AgentEvent = {
  id: string;
  job_id?: string | null;
  company_id: string;
  event_type: string;
  message: string;
  created_at: string;
};

export type AgentSettings = {
  company_id: string;
  /**
   * Legacy column, ignored by all code. Founder decision D1: the
   * customer approves every filing, so there is no auto-approve mode.
   */
  approval_mode: "all" | "flagged_only";
  created_at: string;
  updated_at: string;
};
