import { z } from 'zod'

// Delivery status enum
export const deliveryStatusSchema = z.enum([
  'PENDING',
  'IN_TRANSIT',
  'COMPLETED',
  'CANCELLED',
])

// Create delivery schema
export const createDeliverySchema = z.object({
  indentId: z.string().min(1, 'Indent is required'),
  quantity: z.number().positive('Quantity must be positive'),
  deliveryDate: z.string().min(1, 'Delivery date is required'),
  weighmentProof: z.string().optional(),
  dispatchProof: z.string().optional(),
})

// Delivery type
export type Delivery = z.infer<typeof createDeliverySchema> & {
  id: string
  purchaseId: string
  farmerId: string
  productId: string
  status: string
  companyId: string
  userId: string
  createdAt: Date
  updatedAt: Date
}

// Delivery with details type
export type DeliveryWithDetails = Delivery & {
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
}
