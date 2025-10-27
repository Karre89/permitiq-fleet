/**
 * Classname utilities
 * Provides utilities for conditional CSS class composition
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines and deduplicates Tailwind CSS classes
 * Uses clsx for conditional classes and tailwind-merge for deduplication
 *
 * @param inputs - Class values to combine
 * @returns Merged class string
 *
 * @example
 * ```ts
 * cn('px-2 py-1', condition && 'bg-blue-500', 'text-white')
 * // => 'px-2 py-1 bg-blue-500 text-white' (if condition is true)
 * ```
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
