import { z } from 'zod'

// Purchase status enum
export const purchaseStatusSchema = z.enum([
  'PENDING',
  'COMPLETED',
  'CANCELLED',
])

// Create purchase schema
export const createPurchaseSchema = z.object({
  farmerId: z.string().min(1, 'Farmer is required'),
  productId: z.string().min(1, 'Product is required'),
  quantity: z.number().positive('Quantity must be positive'),
  pricePerUnit: z.number().positive('Price per unit must be positive'),
  purchaseDate: z.string().min(1, 'Purchase date is required'),
  executiveId: z.string().min(1, 'Executive is required'),
  notes: z.string().optional(),
})

// Update purchase schema
export const updatePurchaseSchema = createPurchaseSchema.partial().extend({
  id: z.string().min(1, 'Purchase ID is required'),
  status: purchaseStatusSchema.optional(),
})

// Query parameters schema for purchases
export const queryParamsSchema = z.object({
  page: z.string().default('1'),
  limit: z.string().default('20'),
  search: z.string().default(''),
  sortBy: z
    .enum(['purchaseDate', 'totalAmount', 'quantity', 'farmerId', 'productId'])
    .default('purchaseDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  farmerId: z.string().default(''),
  productId: z.string().default(''),
  status: purchaseStatusSchema.optional(),
  startDate: z.string().default(''),
  endDate: z.string().default(''),
})

// Purchase type
export type Purchase = z.infer<typeof createPurchaseSchema> & {
  id: string
  totalAmount: number
  status: string
  createdAt: Date
  updatedAt: Date
}

// Purchase with details type
export type PurchaseWithDetails = Purchase & {
  farmer: {
    id: string
    name: string
    code: string
  }
  product: {
    id: string
    name: string
    itemCode: string
    measuringUnit: string
  }
  executive: {
    id: string
    name: string
    email: string
  }
}
