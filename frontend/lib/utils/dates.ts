/**
 * Date utilities
 * Provides functions for date manipulation, formatting, and calculations
 */

import { EXPIRATION_THRESHOLDS } from "../constants";

/**
 * Calculates days between two dates
 *
 * @param from - Start date
 * @param to - End date
 * @returns Number of days (can be negative if 'to' is before 'from')
 */
export function daysBetween(from: Date, to: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const diffMs = to.getTime() - from.getTime();
  return Math.ceil(diffMs / msPerDay);
}

/**
 * Calculates days until a specific date from now
 *
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @returns Number of days until the date (negative if in the past)
 */
export function daysUntil(dateStr: string): number {
  const targetDate = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0); // Normalize to start of day
  return daysBetween(now, targetDate);
}

/**
 * Calculates days since a specific date from now
 *
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @returns Number of days since the date (negative if in the future)
 */
export function daysSince(dateStr: string): number {
  return -daysUntil(dateStr);
}

/**
 * Checks if a date is in the past
 *
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @returns True if date is in the past
 */
export function isExpired(dateStr: string): boolean {
  return daysUntil(dateStr) < 0;
}

/**
 * Checks if a date is expiring soon (within critical threshold)
 *
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @returns True if date is expiring within critical period
 */
export function isExpiringSoon(dateStr: string): boolean {
  const days = daysUntil(dateStr);
  return days >= 0 && days <= EXPIRATION_THRESHOLDS.CRITICAL;
}

/**
 * Determines expiration status based on days until expiration
 *
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @returns Status: 'expired' | 'critical' | 'warning' | 'upcoming' | 'compliant'
 */
export function getExpirationStatus(dateStr: string | null | undefined):
  'expired' | 'critical' | 'warning' | 'upcoming' | 'compliant' {
  if (!dateStr) return 'compliant';

  const days = daysUntil(dateStr);

  if (days < 0) return 'expired';
  if (days <= EXPIRATION_THRESHOLDS.CRITICAL) return 'critical';
  if (days <= EXPIRATION_THRESHOLDS.WARNING) return 'warning';
  if (days <= EXPIRATION_THRESHOLDS.UPCOMING) return 'upcoming';
  return 'compliant';
}

/**
 * Formats date to localized string
 *
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @param options - Intl.DateTimeFormat options
 * @returns Formatted date string
 *
 * @example
 * ```ts
 * formatDate('2025-01-15') // => 'Jan 15, 2025'
 * ```
 */
export function formatDate(
  dateStr: string | null | undefined,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  }
): string {
  if (!dateStr) return "N/A";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", options);
  } catch {
    return "Invalid Date";
  }
}

/**
 * Formats date to relative time (e.g., "3 days ago", "in 5 days")
 *
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @returns Relative time string
 */
export function formatRelativeDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "N/A";

  const days = daysUntil(dateStr);

  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days > 0) return `in ${days} days`;
  return `${Math.abs(days)} days ago`;
}

/**
 * Gets the current date in ISO format (YYYY-MM-DD)
 *
 * @returns Current date string
 */
export function getTodayISO(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * Adds days to a date
 *
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @param days - Number of days to add (can be negative)
 * @returns New date in ISO format
 */
export function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

/**
 * Calculates expiration date for quarterly filing (IFTA)
 *
 * @param quarter - Quarter number (1-4)
 * @param year - Year
 * @returns ISO date string for the expiration date
 */
export function getQuarterExpirationDate(quarter: number, year: number): string {
  const quarterEndDates: Record<number, string> = {
    1: `${year}-04-30`,      // Q1: Jan-Mar, due Apr 30
    2: `${year}-07-31`,      // Q2: Apr-Jun, due Jul 31
    3: `${year}-10-31`,      // Q3: Jul-Sep, due Oct 31
    4: `${year + 1}-01-31`,  // Q4: Oct-Dec, due Jan 31 next year
  };
  return quarterEndDates[quarter] || `${year}-12-31`;
}

/**
 * Gets the current quarter (1-4)
 *
 * @returns Current quarter number
 */
export function getCurrentQuarter(): number {
  const month = new Date().getMonth(); // 0-11
  return Math.floor(month / 3) + 1;
}

/**
 * Gets quarter from a date
 *
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @returns Quarter number (1-4)
 */
export function getQuarter(dateStr: string): number {
  const month = new Date(dateStr).getMonth(); // 0-11
  return Math.floor(month / 3) + 1;
}

/**
 * Validates ISO date string format
 *
 * @param dateStr - Date string to validate
 * @returns True if valid ISO date format (YYYY-MM-DD)
 */
export function isValidISODate(dateStr: string): boolean {
  const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!isoDateRegex.test(dateStr)) return false;
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}
