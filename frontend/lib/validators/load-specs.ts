/**
 * Zod validation schemas for Load & Axle Calculator
 */

import { z } from 'zod';

// List of all US state codes
const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
] as const;

/**
 * Load specifications validation schema
 */
export const loadSpecsSchema = z.object({
  width: z
    .number({
      required_error: 'Width is required',
      invalid_type_error: 'Width must be a number'
    })
    .positive('Width must be greater than 0')
    .max(30, 'Width cannot exceed 30 feet (contact us for exceptional loads)')
    .refine(val => val >= 1, {
      message: 'Width must be at least 1 foot'
    }),

  height: z
    .number({
      required_error: 'Height is required',
      invalid_type_error: 'Height must be a number'
    })
    .positive('Height must be greater than 0')
    .max(25, 'Height cannot exceed 25 feet (contact us for exceptional loads)')
    .refine(val => val >= 1, {
      message: 'Height must be at least 1 foot'
    }),

  length: z
    .number({
      required_error: 'Length is required',
      invalid_type_error: 'Length must be a number'
    })
    .positive('Length must be greater than 0')
    .max(150, 'Length cannot exceed 150 feet (contact us for exceptional loads)')
    .refine(val => val >= 1, {
      message: 'Length must be at least 1 foot'
    }),

  weight: z
    .number({
      required_error: 'Weight is required',
      invalid_type_error: 'Weight must be a number'
    })
    .positive('Weight must be greater than 0')
    .max(300000, 'Weight cannot exceed 300,000 lbs (contact us for exceptional loads)')
    .refine(val => val >= 1000, {
      message: 'Weight must be at least 1,000 lbs'
    }),

  axleCount: z
    .number({
      required_error: 'Number of axles is required',
      invalid_type_error: 'Axle count must be a number'
    })
    .int('Axle count must be a whole number')
    .min(1, 'Must have at least 1 axle')
    .max(20, 'Axle count cannot exceed 20 (contact us for exceptional configurations)'),

  axleSpacing: z
    .number({
      invalid_type_error: 'Axle spacing must be a number'
    })
    .positive('Axle spacing must be greater than 0')
    .max(240, 'Axle spacing cannot exceed 240 inches')
    .optional()
    .refine((val) => val === undefined || val >= 24, {
      message: 'Axle spacing should be at least 24 inches'
    }),

  states: z
    .array(
      z.enum(US_STATES as unknown as [string, ...string[]], {
        errorMap: () => ({ message: 'Invalid state code' })
      })
    )
    .min(1, 'Select at least one state')
    .max(10, 'Maximum 10 states can be selected')
    .refine((states) => new Set(states).size === states.length, {
      message: 'Duplicate states are not allowed'
    })
});

/**
 * Type inference from schema
 */
export type LoadSpecsFormData = z.infer<typeof loadSpecsSchema>;

/**
 * Validation helper with detailed error messages
 */
export function validateLoadSpecs(data: unknown) {
  try {
    return {
      success: true as const,
      data: loadSpecsSchema.parse(data)
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message
      }));

      return {
        success: false as const,
        errors
      };
    }

    return {
      success: false as const,
      errors: [{ field: 'unknown', message: 'Validation failed' }]
    };
  }
}

/**
 * Default values for form
 */
export const defaultLoadSpecs: LoadSpecsFormData = {
  width: 8.5,
  height: 13.5,
  length: 53,
  weight: 45000,
  axleCount: 5,
  axleSpacing: 51,
  states: ['TX']
};

/**
 * Sample heavy-haul load specs for testing
 */
export const sampleLoads = {
  standardLoad: {
    name: 'Standard Dry Van Load',
    specs: {
      width: 8.5,
      height: 13.5,
      length: 53,
      weight: 45000,
      axleCount: 5,
      axleSpacing: 51,
      states: ['TX', 'LA', 'MS']
    }
  },
  oversizeLoad: {
    name: 'Oversize Construction Equipment',
    specs: {
      width: 12,
      height: 13.5,
      length: 60,
      weight: 75000,
      axleCount: 6,
      axleSpacing: 48,
      states: ['TX', 'OK', 'AR']
    }
  },
  heavyLoad: {
    name: 'Heavy Industrial Machinery',
    specs: {
      width: 10,
      height: 14,
      length: 55,
      weight: 95000,
      axleCount: 7,
      axleSpacing: 54,
      states: ['CA', 'NV', 'AZ']
    }
  },
  superload: {
    name: 'Superload - Large Transformer',
    specs: {
      width: 16,
      height: 15.5,
      length: 75,
      weight: 150000,
      axleCount: 12,
      axleSpacing: 60,
      states: ['OH', 'PA', 'NY']
    }
  }
};

/**
 * Get state name from code
 */
export const STATE_NAMES: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa',
  KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
  MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri',
  MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey',
  NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio',
  OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina',
  SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont',
  VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming'
};
