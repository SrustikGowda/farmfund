import { z } from 'zod'

// Indent status enum
export const indentStatusSchema = z.enum([
  'DRAFT',
  'SUBMITTED',
  'APPROVED',
  'REJECTED',
  'IN_PROGRESS',
  'COMPLETED',
])

// Create indent schema
export const createIndentSchema = z.object({
  purchaseId: z.string().min(1, 'Purchase is required'),
  farmerId: z.string().min(1, 'Farmer is required'),
  productId: z.string().min(1, 'Product is required'),
  quantity: z.number().positive('Quantity must be positive'),
  indentDate: z.string().min(1, 'Indent date is required'),
})

// Update indent schema
export const updateIndentSchema = createIndentSchema.partial().extend({
  id: z.string().min(1, 'Indent ID is required'),
  status: indentStatusSchema.optional(),
})

// Query parameters schema for indents
export const queryParamsSchema = z.object({
  page: z.string().default('1'),
  limit: z.string().default('20'),
  search: z.string().default(''),
  sortBy: z
    .enum(['indentDate', 'quantity', 'status', 'farmerId', 'productId'])
    .default('indentDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  farmerId: z.string().default(''),
  productId: z.string().default(''),
  status: indentStatusSchema.optional(),
  startDate: z.string().default(''),
  endDate: z.string().default(''),
})

// Indent type
export type Indent = z.infer<typeof createIndentSchema> & {
  id: string
  status: string
  companyId: string
  userId: string
  createdAt: Date
  updatedAt: Date
}

// Indent with details type
export type IndentWithDetails = Indent & {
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
  user: {
    id: string
    name: string
    email: string
  }
  deliveredQuantity: number
  remainingQuantity: number
  deliveryCount: number
}
