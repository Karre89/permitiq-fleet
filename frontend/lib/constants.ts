/**
 * Application-wide constants and configuration
 * Centralizes magic strings, status mappings, and UI configurations
 */

// ============================================================================
// STATUS CONFIGURATIONS
// ============================================================================

/**
 * Truck status definitions
 */
export const TRUCK_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  MAINTENANCE: "maintenance",
  RETIRED: "retired",
} as const;

export type TruckStatus = typeof TRUCK_STATUS[keyof typeof TRUCK_STATUS];

/**
 * Filing status definitions
 */
export const FILING_STATUS = {
  PENDING: "pending",
  FILED: "filed",
  EXPIRED: "expired",
  EXPIRING_SOON: "expiring_soon",
} as const;

export type FilingStatus = typeof FILING_STATUS[keyof typeof FILING_STATUS];

/**
 * Driver status definitions
 */
export const DRIVER_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  ON_LEAVE: "on_leave",
} as const;

export type DriverStatus = typeof DRIVER_STATUS[keyof typeof DRIVER_STATUS];

/**
 * Document type definitions
 */
export const DOCUMENT_TYPE = {
  INSURANCE: "insurance",
  REGISTRATION: "registration",
  MEDICAL_CARD: "medical_card",
  LICENSE: "license",
  OTHER: "other",
} as const;

export type DocumentType = typeof DOCUMENT_TYPE[keyof typeof DOCUMENT_TYPE];

/**
 * Alert priority levels
 */
export const ALERT_PRIORITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
} as const;

export type AlertPriority = typeof ALERT_PRIORITY[keyof typeof ALERT_PRIORITY];

// ============================================================================
// BADGE VARIANT MAPPINGS
// ============================================================================

/**
 * Maps truck status to UI badge variant
 */
export const TRUCK_STATUS_VARIANTS = {
  [TRUCK_STATUS.ACTIVE]: "default",
  [TRUCK_STATUS.INACTIVE]: "secondary",
  [TRUCK_STATUS.MAINTENANCE]: "outline",
  [TRUCK_STATUS.RETIRED]: "destructive",
} as const;

/**
 * Maps filing status to UI badge variant
 */
export const FILING_STATUS_VARIANTS = {
  [FILING_STATUS.PENDING]: "secondary",
  [FILING_STATUS.FILED]: "default",
  [FILING_STATUS.EXPIRED]: "destructive",
  [FILING_STATUS.EXPIRING_SOON]: "outline",
} as const;

/**
 * Maps driver status to UI badge variant
 */
export const DRIVER_STATUS_VARIANTS = {
  [DRIVER_STATUS.ACTIVE]: "default",
  [DRIVER_STATUS.INACTIVE]: "secondary",
  [DRIVER_STATUS.ON_LEAVE]: "outline",
} as const;

/**
 * Maps alert priority to UI badge variant
 */
export const ALERT_PRIORITY_VARIANTS = {
  [ALERT_PRIORITY.LOW]: "secondary",
  [ALERT_PRIORITY.MEDIUM]: "outline",
  [ALERT_PRIORITY.HIGH]: "default",
  [ALERT_PRIORITY.CRITICAL]: "destructive",
} as const;

// ============================================================================
// STATUS COLORS
// ============================================================================

/**
 * Color schemes for different statuses (for charts, indicators, etc.)
 */
export const STATUS_COLORS = {
  compliant: {
    bg: "bg-green-100",
    text: "text-green-800",
    border: "border-green-300",
    hex: "#22c55e",
  },
  warning: {
    bg: "bg-yellow-100",
    text: "text-yellow-800",
    border: "border-yellow-300",
    hex: "#eab308",
  },
  critical: {
    bg: "bg-orange-100",
    text: "text-orange-800",
    border: "border-orange-300",
    hex: "#f97316",
  },
  expired: {
    bg: "bg-red-100",
    text: "text-red-800",
    border: "border-red-300",
    hex: "#ef4444",
  },
} as const;

// ============================================================================
// FILING TYPES
// ============================================================================

/**
 * Compliance filing types
 */
export const FILING_TYPES = {
  IFTA: "IFTA",
  IRP: "IRP",
  UCR: "UCR",
  BOC3: "BOC3",
  HVUT: "HVUT",
  MEDICAL: "MEDICAL",
  INSURANCE: "INSURANCE",
} as const;

export type FilingType = typeof FILING_TYPES[keyof typeof FILING_TYPES];

/**
 * Filing type display names
 */
export const FILING_TYPE_LABELS: Record<FilingType, string> = {
  [FILING_TYPES.IFTA]: "IFTA (International Fuel Tax Agreement)",
  [FILING_TYPES.IRP]: "IRP (International Registration Plan)",
  [FILING_TYPES.UCR]: "UCR (Unified Carrier Registration)",
  [FILING_TYPES.BOC3]: "BOC-3 (Process Agent)",
  [FILING_TYPES.HVUT]: "HVUT (Heavy Vehicle Use Tax)",
  [FILING_TYPES.MEDICAL]: "Medical Certificate",
  [FILING_TYPES.INSURANCE]: "Insurance Certificate",
};

/**
 * Filing frequencies
 */
export const FILING_FREQUENCY = {
  QUARTERLY: "quarterly",
  ANNUAL: "annual",
  BIENNIAL: "biennial",
  ONE_TIME: "one_time",
} as const;

/**
 * Filing type frequencies mapping
 */
export const FILING_TYPE_FREQUENCY: Record<FilingType, typeof FILING_FREQUENCY[keyof typeof FILING_FREQUENCY]> = {
  [FILING_TYPES.IFTA]: FILING_FREQUENCY.QUARTERLY,
  [FILING_TYPES.IRP]: FILING_FREQUENCY.ANNUAL,
  [FILING_TYPES.UCR]: FILING_FREQUENCY.ANNUAL,
  [FILING_TYPES.BOC3]: FILING_FREQUENCY.BIENNIAL,
  [FILING_TYPES.HVUT]: FILING_FREQUENCY.ANNUAL,
  [FILING_TYPES.MEDICAL]: FILING_FREQUENCY.BIENNIAL,
  [FILING_TYPES.INSURANCE]: FILING_FREQUENCY.ANNUAL,
};

// ============================================================================
// EXPIRATION THRESHOLDS
// ============================================================================

/**
 * Days before expiration for different alert levels
 */
export const EXPIRATION_THRESHOLDS = {
  CRITICAL: 7,    // Red alert: 7 days or less
  WARNING: 14,    // Yellow warning: 8-14 days
  UPCOMING: 30,   // Blue info: 15-30 days
} as const;

// ============================================================================
// PAGINATION & LIMITS
// ============================================================================

/**
 * Default pagination settings
 */
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
  MAX_PAGE_SIZE: 100,
} as const;

/**
 * File upload limits
 */
export const FILE_LIMITS = {
  MAX_SIZE_MB: 10,
  MAX_SIZE_BYTES: 10 * 1024 * 1024,
  ALLOWED_TYPES: [
    "application/pdf",
    "image/jpeg",
    "image/jpg",
    "image/png",
  ],
  ALLOWED_EXTENSIONS: [".pdf", ".jpg", ".jpeg", ".png"],
} as const;

// ============================================================================
// UI CONFIGURATIONS
// ============================================================================

/**
 * Animation durations (in milliseconds)
 */
export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
} as const;

/**
 * Toast notification durations (in milliseconds)
 */
export const TOAST_DURATION = {
  SHORT: 2000,
  NORMAL: 4000,
  LONG: 6000,
} as const;

/**
 * Skeleton loader configurations
 */
export const SKELETON_COUNTS = {
  TABLE_ROWS: 5,
  CARDS: 6,
  LIST_ITEMS: 8,
} as const;

// ============================================================================
// VALIDATION RULES
// ============================================================================

/**
 * VIN validation
 */
export const VIN_LENGTH = 17;

/**
 * State code validation
 */
export const STATE_CODE_LENGTH = 2;

/**
 * ZIP code regex
 */
export const ZIP_CODE_REGEX = /^\d{5}(-\d{4})?$/;

/**
 * Phone number regex (US/Canada)
 */
export const PHONE_REGEX = /^\+?1?\d{10,14}$/;

/**
 * Date format (ISO 8601)
 */
export const DATE_FORMAT = "YYYY-MM-DD";

/**
 * Display date format
 */
export const DISPLAY_DATE_FORMAT = "MMM DD, YYYY";

// ============================================================================
// CSV IMPORT CONFIGURATIONS
// ============================================================================

/**
 * Required CSV columns for ELD import
 */
export const CSV_REQUIRED_COLUMNS = ["date", "vin", "state", "miles", "fuel"];

/**
 * CSV validation patterns
 */
export const CSV_PATTERNS = {
  DATE: /^\d{4}-\d{2}-\d{2}$/,
  VIN: /^[A-HJ-NPR-Z0-9]{17}$/,
  STATE: /^[A-Z]{2}$/,
} as const;

// ============================================================================
// SUBSCRIPTION TIERS
// ============================================================================

/**
 * Subscription tier definitions (per-truck pricing model)
 */
export const SUBSCRIPTION_TIERS = {
  OWNER_OPERATOR: "owner_operator",
  SMALL_FLEET: "small_fleet",
  MID_FLEET: "mid_fleet",
  ENTERPRISE: "enterprise",
} as const;

export type SubscriptionTier = typeof SUBSCRIPTION_TIERS[keyof typeof SUBSCRIPTION_TIERS];

/**
 * Per-truck pricing (cents)
 */
export const TIER_PRICING = {
  [SUBSCRIPTION_TIERS.OWNER_OPERATOR]: { flatMonthly: 2900, perTruck: 0 },
  [SUBSCRIPTION_TIERS.SMALL_FLEET]: { flatMonthly: 0, perTruck: 1200 },
  [SUBSCRIPTION_TIERS.MID_FLEET]: { flatMonthly: 0, perTruck: 1000 },
  [SUBSCRIPTION_TIERS.ENTERPRISE]: { flatMonthly: 0, perTruck: 800 },
} as const;

/**
 * Subscription tier limits
 */
export const TIER_LIMITS = {
  [SUBSCRIPTION_TIERS.OWNER_OPERATOR]: {
    trucks: 3,
    drivers: 3,
    users: 1,
    storage_gb: 1,
  },
  [SUBSCRIPTION_TIERS.SMALL_FLEET]: {
    trucks: 25,
    drivers: 25,
    users: 5,
    storage_gb: 10,
  },
  [SUBSCRIPTION_TIERS.MID_FLEET]: {
    trucks: 100,
    drivers: 100,
    users: 20,
    storage_gb: 50,
  },
  [SUBSCRIPTION_TIERS.ENTERPRISE]: {
    trucks: Infinity,
    drivers: Infinity,
    users: Infinity,
    storage_gb: Infinity,
  },
} as const;

// ============================================================================
// API ENDPOINTS (for potential future use)
// ============================================================================

/**
 * External API endpoints
 */
export const API_ENDPOINTS = {
  SENDGRID: "https://api.sendgrid.com/v3/mail/send",
  TWILIO: "https://api.twilio.com/2010-04-01",
  ANTHROPIC: "https://api.anthropic.com/v1",
} as const;

// ============================================================================
// CHART CONFIGURATIONS
// ============================================================================

/**
 * Chart color palette
 */
export const CHART_COLORS = {
  primary: ["#6366f1", "#8b5cf6", "#ec4899"],
  status: ["#22c55e", "#eab308", "#f97316", "#ef4444"],
  gradient: {
    from: "#667eea",
    to: "#764ba2",
  },
} as const;

// ============================================================================
// ICON SIZES
// ============================================================================

/**
 * Standard icon sizes
 */
export const ICON_SIZES = {
  XS: 12,
  SM: 16,
  MD: 20,
  LG: 24,
  XL: 32,
} as const;

// ============================================================================
// ROUTES
// ============================================================================

/**
 * Application routes
 */
export const ROUTES = {
  HOME: "/",
  LOGIN: "/(auth)/login",
  REGISTER: "/(auth)/register",
  DASHBOARD: "/dashboard",
  COMPANY: "/dashboard/company",
  PROFILE: "/dashboard/profile",
  SETTINGS: "/dashboard/settings",
  TRUCKS: "/dashboard/trucks",
  FILINGS: "/dashboard/filings",
  DRIVERS: "/dashboard/drivers",
  DOCUMENTS: "/dashboard/documents",
  ALERTS: "/dashboard/alerts",
  CSV_IMPORT: "/dashboard/csv-import",
  PRICING: "/pricing",
} as const;

export type Route = typeof ROUTES[keyof typeof ROUTES];
