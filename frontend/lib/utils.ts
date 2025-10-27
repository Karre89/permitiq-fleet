/**
 * Utility Functions - Main Export
 * Re-exports all utility functions from organized modules
 *
 * @deprecated Import from specific modules instead (e.g., @/lib/utils/dates)
 * This file is kept for backward compatibility
 */

// Export everything from utility modules
export * from "./utils/classnames";
export * from "./utils/dates";
export * from "./utils/formatting";
export * from "./utils/validation";
export * from "./utils/status";
export * from "./utils/calculations";

// Re-export cn for backward compatibility
export { cn } from "./utils/classnames";
