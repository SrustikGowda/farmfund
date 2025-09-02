import * as z from 'zod'

// Company validators
export const companySchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .min(1, 'Company name is required')
    .max(100, 'Company name must be less than 100 characters'),
  code: z
    .string()
    .min(1, 'Company code is required')
    .max(20, 'Company code must be less than 20 characters'),
  address: z
    .string()
    .min(1, 'Address is required')
    .max(200, 'Address must be less than 200 characters'),
  city: z
    .string()
    .min(1, 'City is required')
    .max(50, 'City must be less than 50 characters'),
  state: z
    .string()
    .min(1, 'State is required')
    .max(50, 'State must be less than 50 characters'),
  pincode: z
    .string()
    .min(6, 'Pincode must be at least 6 characters')
    .max(10, 'Pincode must be less than 10 characters'),
  phone: z
    .string()
    .min(10, 'Phone number must be at least 10 characters')
    .max(15, 'Phone number must be less than 15 characters'),
  email: z.string().email('Invalid email address'),
  gstin: z.string().optional(),
  pan: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
})

export const createCompanySchema = companySchema.extend({
  status: z.enum(['ACTIVE', 'INACTIVE']),
})
export const updateCompanySchema = companySchema.partial().extend({
  id: z.string().min(1, 'Company ID is required'),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
})

// Farmer validators
export const farmerSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .min(1, 'Farmer name is required')
    .max(100, 'Farmer name must be less than 100 characters'),
  code: z
    .string()
    .min(1, 'Farmer code is required')
    .max(20, 'Farmer code must be less than 20 characters'),
  phone: z
    .string()
    .min(10, 'Phone number must be at least 10 characters')
    .max(15, 'Phone number must be less than 15 characters'),
  email: z.string().email('Invalid email address').optional(),
  address: z
    .string()
    .min(1, 'Address is required')
    .max(200, 'Address must be less than 200 characters'),
  village: z
    .string()
    .min(1, 'Village is required')
    .max(50, 'Village must be less than 50 characters'),
  district: z
    .string()
    .min(1, 'District is required')
    .max(50, 'District must be less than 50 characters'),
  state: z
    .string()
    .min(1, 'State is required')
    .max(50, 'State must be less than 50 characters'),
  pincode: z
    .string()
    .min(6, 'Pincode must be at least 6 characters')
    .max(10, 'Pincode must be less than 10 characters'),
  bankName: z.string().optional(),
  bankAccount: z.string().optional(),
  bankIfsc: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  companyId: z.string().min(1, 'Company is required'),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
})

export const createFarmerSchema = farmerSchema.extend({
  status: z.enum(['ACTIVE', 'INACTIVE']),
})
export const updateFarmerSchema = farmerSchema.partial().extend({
  id: z.string().min(1, 'Farmer ID is required'),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
})

// Product validators
export const measuringUnitSchema = z.enum(['KG', 'L', 'PCS'])

export const productSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .min(1, 'Product name is required')
    .max(100, 'Product name must be less than 100 characters'),
  itemCode: z
    .string()
    .min(1, 'Item code is required')
    .max(20, 'Item code must be less than 20 characters'),
  description: z
    .string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
  measuringUnit: measuringUnitSchema,
  price: z.number().min(0, 'Price must be non-negative'),
  hsnCode: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
})

export const createProductSchema = productSchema.extend({
  status: z.enum(['ACTIVE', 'INACTIVE']),
})
export const updateProductSchema = productSchema.partial().extend({
  id: z.string().min(1, 'Product ID is required'),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
})

// Common query parameters for pagination and search
export const queryParamsSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(100).default(20),
  search: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
})

// Export types
export type Company = z.infer<typeof companySchema>
export type CreateCompany = z.infer<typeof createCompanySchema>
export type UpdateCompany = z.infer<typeof updateCompanySchema>

export type Farmer = z.infer<typeof farmerSchema>
export type CreateFarmer = z.infer<typeof createFarmerSchema>
export type UpdateFarmer = z.infer<typeof updateFarmerSchema>

export type Product = z.infer<typeof productSchema>
export type CreateProduct = z.infer<typeof createProductSchema>
export type UpdateProduct = z.infer<typeof updateProductSchema>

export type MeasuringUnit = z.infer<typeof measuringUnitSchema>
export type QueryParams = z.infer<typeof queryParamsSchema>
