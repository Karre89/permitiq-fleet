import { z } from "zod"

// User schemas
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
})

// Company schemas
export const companySchema = z.object({
  dot_number: z.string().min(1, "DOT number is required"),
  mc_number: z.string().optional(),
  name: z.string().min(2, "Company name is required"),
  address: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().length(2, "State must be 2 letters"),
  zip_code: z.string().regex(/^\d{5}(-\d{4})?$/, "Invalid ZIP code"),
  phone: z.string().regex(/^\+?1?\d{10,14}$/, "Invalid phone number"),
  email: z.string().email("Invalid email address"),
})

// Truck schemas
export const truckSchema = z.object({
  vin: z.string().length(17, "VIN must be 17 characters"),
  license_plate: z.string().min(1, "License plate is required"),
  state: z.string().length(2, "State must be 2 letters"),
  year: z.number().min(1900).max(new Date().getFullYear() + 1),
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  status: z.enum(["active", "inactive", "maintenance"]).default("active"),
})

// Filing schemas
export const filingSchema = z.object({
  filing_type: z.enum(["UCR", "IFTA", "IRP", "BOC3", "MEDICAL", "INSURANCE"]),
  truck_id: z.number().optional(),
  due_date: z.string().or(z.date()),
  filed_date: z.string().or(z.date()).optional(),
  expiration_date: z.string().or(z.date()).optional(),
  status: z.enum(["pending", "filed", "expired"]).default("pending"),
  amount: z.number().optional(),
  confirmation_number: z.string().optional(),
  notes: z.string().optional(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type CompanyInput = z.infer<typeof companySchema>
export type TruckInput = z.infer<typeof truckSchema>
export type FilingInput = z.infer<typeof filingSchema>