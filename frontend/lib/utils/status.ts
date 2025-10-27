/**
 * Status utilities
 * Provides functions for status badges, icons, and colors
 */

import {
  TRUCK_STATUS_VARIANTS,
  FILING_STATUS_VARIANTS,
  DRIVER_STATUS_VARIANTS,
  ALERT_PRIORITY_VARIANTS,
  STATUS_COLORS,
} from "../constants";
import type { TruckStatus, FilingStatus, DriverStatus, AlertPriority } from "../constants";

/**
 * Gets badge variant for truck status
 *
 * @param status - Truck status
 * @returns Badge variant
 */
export function getTruckStatusVariant(status: TruckStatus): "default" | "secondary" | "destructive" | "outline" {
  return TRUCK_STATUS_VARIANTS[status] as any;
}

/**
 * Gets badge variant for filing status
 *
 * @param status - Filing status
 * @returns Badge variant
 */
export function getFilingStatusVariant(status: FilingStatus): "default" | "secondary" | "destructive" | "outline" {
  return FILING_STATUS_VARIANTS[status] as any;
}

/**
 * Gets badge variant for driver status
 *
 * @param status - Driver status
 * @returns Badge variant
 */
export function getDriverStatusVariant(status: DriverStatus): "default" | "secondary" | "destructive" | "outline" {
  return DRIVER_STATUS_VARIANTS[status] as any;
}

/**
 * Gets badge variant for alert priority
 *
 * @param priority - Alert priority
 * @returns Badge variant
 */
export function getAlertPriorityVariant(priority: AlertPriority): "default" | "secondary" | "destructive" | "outline" {
  return ALERT_PRIORITY_VARIANTS[priority] as any;
}

/**
 * Gets color scheme for a compliance status
 *
 * @param status - Compliance status
 * @returns Color scheme object
 */
export function getStatusColors(status: keyof typeof STATUS_COLORS) {
  return STATUS_COLORS[status];
}

/**
 * Gets status-specific icon name
 * Note: Returns icon names that should be used with lucide-react
 *
 * @param status - Filing status
 * @returns Icon name
 */
export function getFilingStatusIcon(status: FilingStatus): string {
  const icons: Record<FilingStatus, string> = {
    pending: "Clock",
    filed: "CheckCircle2",
    expired: "AlertCircle",
    expiring_soon: "AlertTriangle",
  };
  return icons[status] || "FileText";
}

/**
 * Gets status-specific icon name for trucks
 *
 * @param status - Truck status
 * @returns Icon name
 */
export function getTruckStatusIcon(status: TruckStatus): string {
  const icons: Record<TruckStatus, string> = {
    active: "CheckCircle2",
    inactive: "Circle",
    maintenance: "Wrench",
    retired: "Archive",
  };
  return icons[status] || "Truck";
}

/**
 * Gets compliance status badge props based on expiration date
 *
 * @param expirationDate - ISO date string
 * @returns Object with variant and label
 */
export function getExpirationBadge(expirationDate: string | null): {
  variant: "default" | "secondary" | "destructive" | "outline";
  label: string;
} {
  if (!expirationDate) {
    return { variant: "secondary", label: "No Expiration" };
  }

  const now = new Date();
  const expiration = new Date(expirationDate);
  const diffDays = Math.ceil((expiration.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { variant: "destructive", label: "Expired" };
  } else if (diffDays === 0) {
    return { variant: "destructive", label: "Expires Today" };
  } else if (diffDays === 1) {
    return { variant: "destructive", label: "Expires Tomorrow" };
  } else if (diffDays <= 7) {
    return { variant: "destructive", label: `${diffDays}d left` };
  } else if (diffDays <= 30) {
    return { variant: "outline", label: `${diffDays}d left` };
  } else {
    return { variant: "default", label: `${diffDays}d left` };
  }
}
