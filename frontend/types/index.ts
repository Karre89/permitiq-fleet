/**
 * Type Definitions
 * Centralized TypeScript interfaces and types for the application
 */

// ============================================================================
// BASE TYPES
// ============================================================================

/**
 * Base entity with audit fields
 */
export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at?: string;
}

// ============================================================================
// USER & AUTHENTICATION
// ============================================================================

/**
 * User role enumeration
 */
export type UserRole = "admin" | "manager" | "driver" | "user";

/**
 * User entity
 */
export interface User extends BaseEntity {
  email: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  company_id?: string;
  is_active: boolean;
}

/**
 * Authentication state
 */
export interface AuthState {
  user: User | null;
  loading: boolean;
  error: Error | null;
}

// ============================================================================
// COMPANY
// ============================================================================

/**
 * Subscription tier levels
 */
export type SubscriptionTier = "starter" | "pro" | "enterprise";

/**
 * Subscription status
 */
export type SubscriptionStatus = "active" | "cancelled" | "past_due" | "trialing";

/**
 * Company entity
 */
export interface Company extends BaseEntity {
  usdot_number: string;  // Changed from dot_number to match schema
  mc_number?: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  phone: string;
  email: string;
  subscription_tier: SubscriptionTier;
  subscription_status: SubscriptionStatus;
  stripe_customer_id?: string;
}

// ============================================================================
// TRUCK
// ============================================================================

/**
 * Truck status
 */
export type TruckStatus = "active" | "inactive" | "maintenance" | "retired";

/**
 * Truck entity
 */
export interface Truck extends BaseEntity {
  company_id: string;
  vin: string;
  license_plate: string;
  state: string;
  year: number;
  make: string;
  model: string;
  status: TruckStatus;
}

// ============================================================================
// FILING
// ============================================================================

/**
 * Filing types for compliance
 */
export type FilingType = "UCR" | "IFTA" | "IRP" | "BOC3" | "HVUT" | "MEDICAL" | "INSURANCE";

/**
 * Filing status
 */
export type FilingStatus = "pending" | "filed" | "expired" | "expiring_soon";

/**
 * Filing entity
 */
export interface Filing extends BaseEntity {
  company_id: string;
  truck_id?: string;
  filing_type: FilingType;
  filing_date: string;
  expiration_date?: string;
  status: FilingStatus;
  amount?: number;
  confirmation_number?: string;
  document_url?: string;
  notes?: string;
}

// ============================================================================
// DRIVER
// ============================================================================

/**
 * Driver status
 */
export type DriverStatus = "active" | "inactive" | "on_leave";

/**
 * Driver entity
 */
export interface Driver extends BaseEntity {
  company_id: string;
  name: string;
  email?: string;
  phone?: string;
  license_number: string;
  license_state: string;
  license_expiration?: string;
  medical_card_expiration?: string;
  hire_date?: string;
  status: DriverStatus;
}

// ============================================================================
// DOCUMENT
// ============================================================================

/**
 * Document type
 */
export type DocumentType = "insurance" | "registration" | "medical_card" | "license" | "other";

/**
 * Document entity
 */
export interface Document extends BaseEntity {
  company_id: string;
  truck_id?: string;
  driver_id?: string;
  file_url: string;
  file_name: string;
  file_type: DocumentType;
  file_size?: number;
  expiration_date?: string;
}

// ============================================================================
// ALERT
// ============================================================================

/**
 * Alert types
 */
export type AlertType = "expiration_warning" | "compliance_issue" | "system_notification";

/**
 * Alert priority levels
 */
export type AlertPriority = "low" | "medium" | "high" | "critical";

/**
 * Alert entity
 */
export interface Alert extends BaseEntity {
  company_id: string;
  alert_type: AlertType;
  priority: AlertPriority;
  message: string;
  is_read: boolean;
  related_entity_type?: "filing" | "document" | "truck" | "driver";
  related_entity_id?: string;
}

// ============================================================================
// COMPLIANCE
// ============================================================================

/**
 * Compliance status levels
 */
export type ComplianceStatusLevel = "compliant" | "warning" | "critical" | "expired";

/**
 * Compliance status information
 */
export interface ComplianceStatus {
  status: ComplianceStatusLevel;
  days_until_due: number;
  filing: Filing;
}

/**
 * Compliance metrics for dashboard
 */
export interface ComplianceMetrics {
  totalFilings: number;
  compliant: number;
  warning: number;
  critical: number;
  expired: number;
  complianceScore: number;
}

// ============================================================================
// CSV IMPORT
// ============================================================================

/**
 * CSV row for ELD import
 */
export interface CSVRow {
  date: string;
  vin: string;
  state: string;
  miles: number;
  fuel: number;
}

/**
 * CSV validation error
 */
export interface ValidationError {
  row: number;
  field: string;
  message: string;
}

/**
 * State aggregate data
 */
export interface StateAggregate {
  state: string;
  miles: number;
  fuel: number;
  mpg: number;
}

// ============================================================================
// API RESPONSES
// ============================================================================

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================================================
// FORM INPUTS (for validation)
// ============================================================================

/**
 * Login form inputs
 */
export interface LoginInput {
  email: string;
  password: string;
}

/**
 * Registration form inputs
 */
export interface RegisterInput {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
}

/**
 * Company form inputs
 */
export interface CompanyInput {
  usdot_number: string;
  mc_number?: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  phone: string;
  email: string;
}

/**
 * Truck form inputs
 */
export interface TruckInput {
  vin: string;
  license_plate: string;
  state: string;
  year: number;
  make: string;
  model: string;
  status: TruckStatus;
}

/**
 * Filing form inputs
 */
export interface FilingInput {
  filing_type: FilingType;
  truck_id?: string;
  filing_date: string;
  expiration_date?: string;
  status: FilingStatus;
  amount?: number;
  confirmation_number?: string;
  notes?: string;
}