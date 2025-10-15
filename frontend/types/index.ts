export interface User {
  id: number
  email: string
  full_name: string
  phone?: string
  role: "admin" | "manager" | "driver"
  company_id?: number
  is_active: boolean
  created_at: string
  updated_at?: string
}

export interface Company {
  id: number
  dot_number: string
  mc_number?: string
  name: string
  address: string
  city: string
  state: string
  zip_code: string
  phone: string
  email: string
  subscription_tier: "starter" | "pro" | "enterprise"
  subscription_status: "active" | "cancelled" | "past_due"
  stripe_customer_id?: string
  created_at: string
  updated_at?: string
}

export interface Truck {
  id: number
  company_id: number
  vin: string
  license_plate: string
  state: string
  year: number
  make: string
  model: string
  status: "active" | "inactive" | "maintenance"
  created_at: string
  updated_at?: string
}

export interface Filing {
  id: number
  company_id: number
  truck_id?: number
  filing_type: "UCR" | "IFTA" | "IRP" | "BOC3" | "MEDICAL" | "INSURANCE"
  due_date: string
  filed_date?: string
  expiration_date?: string
  status: "pending" | "filed" | "expired"
  amount?: number
  confirmation_number?: string
  document_url?: string
  notes?: string
  created_at: string
  updated_at?: string
}

export interface Alert {
  id: number
  filing_id: number
  user_id: number
  alert_type: "email" | "sms"
  threshold_days: 30 | 15 | 7
  scheduled_date: string
  sent_date?: string
  status: "pending" | "sent" | "failed"
  error_message?: string
  created_at: string
}

export interface ComplianceStatus {
  status: "compliant" | "warning" | "critical" | "expired"
  days_until_due: number
  filing: Filing
}