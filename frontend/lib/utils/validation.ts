/**
 * Validation utilities
 * Provides functions for validating various data types
 */

import {
  VIN_LENGTH,
  STATE_CODE_LENGTH,
  ZIP_CODE_REGEX,
  PHONE_REGEX,
  CSV_PATTERNS,
} from "../constants";

/**
 * Validates a VIN (Vehicle Identification Number)
 *
 * @param vin - VIN to validate
 * @returns True if VIN is valid
 */
export function isValidVIN(vin: string): boolean {
  if (!vin || typeof vin !== "string") return false;
  if (vin.length !== VIN_LENGTH) return false;

  // VIN should not contain I, O, Q
  if (/[IOQ]/i.test(vin)) return false;

  // VIN should only contain alphanumeric characters
  if (!/^[A-HJ-NPR-Z0-9]+$/i.test(vin)) return false;

  return true;
}

/**
 * Validates a US/Canada state code
 *
 * @param state - State code to validate
 * @returns True if state code is valid
 */
export function isValidStateCode(state: string): boolean {
  if (!state || typeof state !== "string") return false;
  if (state.length !== STATE_CODE_LENGTH) return false;
  return /^[A-Z]{2}$/i.test(state);
}

/**
 * Validates a US ZIP code
 *
 * @param zip - ZIP code to validate
 * @returns True if ZIP code is valid
 */
export function isValidZIPCode(zip: string): boolean {
  if (!zip || typeof zip !== "string") return false;
  return ZIP_CODE_REGEX.test(zip);
}

/**
 * Validates a phone number (US/Canada format)
 *
 * @param phone - Phone number to validate
 * @returns True if phone number is valid
 */
export function isValidPhoneNumber(phone: string): boolean {
  if (!phone || typeof phone !== "string") return false;
  return PHONE_REGEX.test(phone);
}

/**
 * Validates an email address
 *
 * @param email - Email to validate
 * @returns True if email is valid
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== "string") return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates a DOT (Department of Transportation) number
 *
 * @param dot - DOT number to validate
 * @returns True if DOT number is valid
 */
export function isValidDOTNumber(dot: string): boolean {
  if (!dot || typeof dot !== "string") return false;
  // DOT numbers are typically 1-8 digits
  return /^\d{1,8}$/.test(dot);
}

/**
 * Validates an MC (Motor Carrier) number
 *
 * @param mc - MC number to validate
 * @returns True if MC number is valid
 */
export function isValidMCNumber(mc: string): boolean {
  if (!mc || typeof mc !== "string") return false;
  // MC numbers are typically 1-7 digits, sometimes prefixed with "MC"
  return /^(MC)?-?\d{1,7}$/i.test(mc);
}

/**
 * Validates a CSV date field
 *
 * @param dateStr - Date string to validate
 * @returns True if date is valid CSV format (YYYY-MM-DD)
 */
export function isValidCSVDate(dateStr: string): boolean {
  if (!dateStr || typeof dateStr !== "string") return false;
  if (!CSV_PATTERNS.DATE.test(dateStr)) return false;

  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

/**
 * Validates a CSV VIN field
 *
 * @param vin - VIN to validate
 * @returns True if VIN matches CSV pattern
 */
export function isValidCSVVIN(vin: string): boolean {
  if (!vin || typeof vin !== "string") return false;
  return CSV_PATTERNS.VIN.test(vin);
}

/**
 * Validates a CSV state field
 *
 * @param state - State code to validate
 * @returns True if state matches CSV pattern
 */
export function isValidCSVState(state: string): boolean {
  if (!state || typeof state !== "string") return false;
  return CSV_PATTERNS.STATE.test(state);
}

/**
 * Validates a positive number
 *
 * @param value - Value to validate
 * @returns True if value is a positive number
 */
export function isPositiveNumber(value: unknown): boolean {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return typeof num === "number" && !isNaN(num) && num >= 0;
}

/**
 * Validates a file size
 *
 * @param sizeInBytes - File size in bytes
 * @param maxSizeInBytes - Maximum allowed size
 * @returns True if file size is within limit
 */
export function isValidFileSize(sizeInBytes: number, maxSizeInBytes: number): boolean {
  return sizeInBytes > 0 && sizeInBytes <= maxSizeInBytes;
}

/**
 * Validates a file type
 *
 * @param fileType - MIME type of file
 * @param allowedTypes - Array of allowed MIME types
 * @returns True if file type is allowed
 */
export function isValidFileType(fileType: string, allowedTypes: string[]): boolean {
  return allowedTypes.includes(fileType);
}

/**
 * Validates a password strength
 *
 * @param password - Password to validate
 * @returns Object with validation result and requirements
 */
export function validatePassword(password: string): {
  isValid: boolean;
  requirements: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
} {
  const requirements = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const isValid = requirements.minLength &&
    requirements.hasUppercase &&
    requirements.hasLowercase &&
    requirements.hasNumber;

  return { isValid, requirements };
}

/**
 * Validates a year value
 *
 * @param year - Year to validate
 * @param minYear - Minimum allowed year (default: 1900)
 * @param maxYear - Maximum allowed year (default: current year + 1)
 * @returns True if year is valid
 */
export function isValidYear(
  year: number,
  minYear: number = 1900,
  maxYear: number = new Date().getFullYear() + 1
): boolean {
  return Number.isInteger(year) && year >= minYear && year <= maxYear;
}

/**
 * Sanitizes user input by removing potentially harmful characters
 *
 * @param input - Input to sanitize
 * @returns Sanitized string
 */
export function sanitizeInput(input: string): string {
  if (!input || typeof input !== "string") return "";
  // Remove HTML tags and script content
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}
