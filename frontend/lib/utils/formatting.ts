/**
 * Formatting utilities
 * Provides functions for formatting numbers, currencies, and other data types
 */

/**
 * Formats a number with thousand separators
 *
 * @param value - Number to format
 * @param decimals - Number of decimal places (default: 0)
 * @returns Formatted number string
 *
 * @example
 * ```ts
 * formatNumber(1234567) // => '1,234,567'
 * formatNumber(1234.567, 2) // => '1,234.57'
 * ```
 */
export function formatNumber(value: number | string, decimals: number = 0): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "0";
  return num.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Formats a currency value
 *
 * @param value - Amount to format
 * @param currency - Currency code (default: 'USD')
 * @returns Formatted currency string
 *
 * @example
 * ```ts
 * formatCurrency(1234.56) // => '$1,234.56'
 * formatCurrency(1234.56, 'EUR') // => '€1,234.56'
 * ```
 */
export function formatCurrency(value: number | string, currency: string = "USD"): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(num);
}

/**
 * Formats miles with commas
 *
 * @param miles - Miles value
 * @returns Formatted miles string
 *
 * @example
 * ```ts
 * formatMiles(123456) // => '123,456 mi'
 * ```
 */
export function formatMiles(miles: number | string): string {
  const num = typeof miles === "string" ? parseFloat(miles) : miles;
  if (isNaN(num)) return "0 mi";
  return `${formatNumber(num)} mi`;
}

/**
 * Formats fuel quantity in gallons
 *
 * @param gallons - Fuel quantity
 * @param decimals - Number of decimal places (default: 1)
 * @returns Formatted fuel string
 *
 * @example
 * ```ts
 * formatFuel(123.456) // => '123.5 gal'
 * ```
 */
export function formatFuel(gallons: number | string, decimals: number = 1): string {
  const num = typeof gallons === "string" ? parseFloat(gallons) : gallons;
  if (isNaN(num)) return "0.0 gal";
  return `${formatNumber(num, decimals)} gal`;
}

/**
 * Calculates and formats MPG (miles per gallon)
 *
 * @param miles - Miles driven
 * @param fuel - Fuel consumed
 * @returns Formatted MPG string
 *
 * @example
 * ```ts
 * formatMPG(350, 50) // => '7.0 mpg'
 * ```
 */
export function formatMPG(miles: number, fuel: number): string {
  if (fuel === 0 || isNaN(miles) || isNaN(fuel)) return "N/A";
  const mpg = miles / fuel;
  return `${formatNumber(mpg, 1)} mpg`;
}

/**
 * Formats a percentage
 *
 * @param value - Value to format (0-100 or 0-1)
 * @param decimals - Number of decimal places (default: 0)
 * @param normalize - Whether to treat input as 0-1 range (default: false)
 * @returns Formatted percentage string
 *
 * @example
 * ```ts
 * formatPercentage(75) // => '75%'
 * formatPercentage(0.75, 1, true) // => '75.0%'
 * ```
 */
export function formatPercentage(
  value: number,
  decimals: number = 0,
  normalize: boolean = false
): string {
  if (isNaN(value)) return "0%";
  const percent = normalize ? value * 100 : value;
  return `${formatNumber(percent, decimals)}%`;
}

/**
 * Formats a phone number to US format
 *
 * @param phone - Phone number string
 * @returns Formatted phone number
 *
 * @example
 * ```ts
 * formatPhoneNumber('1234567890') // => '(123) 456-7890'
 * formatPhoneNumber('+11234567890') // => '+1 (123) 456-7890'
 * ```
 */
export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");

  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }

  if (cleaned.length === 11 && cleaned.startsWith("1")) {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }

  return phone; // Return original if format not recognized
}

/**
 * Formats a VIN (Vehicle Identification Number) with dashes
 *
 * @param vin - VIN string
 * @returns Formatted VIN
 *
 * @example
 * ```ts
 * formatVIN('1HGBH41JXMN109186') // => '1HGBH41JX-MN109186'
 * ```
 */
export function formatVIN(vin: string): string {
  if (!vin || vin.length !== 17) return vin;
  return `${vin.slice(0, 9)}-${vin.slice(9)}`;
}

/**
 * Truncates text to a maximum length with ellipsis
 *
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns Truncated text
 *
 * @example
 * ```ts
 * truncate('This is a long text', 10) // => 'This is a...'
 * ```
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

/**
 * Capitalizes the first letter of a string
 *
 * @param str - String to capitalize
 * @returns Capitalized string
 */
export function capitalize(str: string): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Converts snake_case or kebab-case to Title Case
 *
 * @param str - String to convert
 * @returns Title cased string
 *
 * @example
 * ```ts
 * toTitleCase('medical_card') // => 'Medical Card'
 * toTitleCase('some-status') // => 'Some Status'
 * ```
 */
export function toTitleCase(str: string): string {
  return str
    .replace(/[_-]/g, " ")
    .split(" ")
    .map(word => capitalize(word))
    .join(" ");
}

/**
 * Formats file size in human-readable format
 *
 * @param bytes - File size in bytes
 * @returns Formatted file size
 *
 * @example
 * ```ts
 * formatFileSize(1024) // => '1.0 KB'
 * formatFileSize(1048576) // => '1.0 MB'
 * ```
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${formatNumber(bytes / Math.pow(k, i), 1)} ${sizes[i]}`;
}

/**
 * Pluralizes a word based on count
 *
 * @param count - Number to check
 * @param singular - Singular form of word
 * @param plural - Plural form (optional, defaults to singular + 's')
 * @returns Pluralized string with count
 *
 * @example
 * ```ts
 * pluralize(1, 'truck') // => '1 truck'
 * pluralize(2, 'truck') // => '2 trucks'
 * pluralize(2, 'company', 'companies') // => '2 companies'
 * ```
 */
export function pluralize(count: number, singular: string, plural?: string): string {
  const word = count === 1 ? singular : (plural || `${singular}s`);
  return `${count} ${word}`;
}
