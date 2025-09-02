/**
 * Inventory Math Utilities
 *
 * This module provides functions to recompute inventory levels based on
 * purchases, deliveries, returns, and damages. The inventory is calculated
 * using the formula:
 *
 * currentStock = totalPurchased - totalDelivered - totalReturned - totalDamaged
 *
 * For production, this should be implemented as a materialized view or
 * derived table strategy as noted in the Prisma schema.
 */

// Mock data - in production, this would be database queries
let mockInventory = [
  {
    productId: '1',
    totalPurchased: 100,
    totalDelivered: 0,
    totalReturned: 0,
    totalDamaged: 0,
    currentStock: 100,
    lastUpdated: new Date('2024-01-15'),
  },
  {
    productId: '2',
    totalPurchased: 50,
    totalDelivered: 0,
    totalReturned: 0,
    totalDamaged: 0,
    currentStock: 50,
    lastUpdated: new Date('2024-01-16'),
  },
]

let mockPurchases = [
  {
    id: '1',
    productId: '1',
    quantity: 100,
    status: 'COMPLETED',
  },
  {
    id: '2',
    productId: '2',
    quantity: 50,
    status: 'COMPLETED',
  },
]

let mockDeliveries = [
  {
    id: '1',
    productId: '1',
    quantity: 20,
    status: 'COMPLETED',
  },
]

let mockReturns = [
  {
    id: '1',
    productId: '1',
    quantity: 5,
    status: 'COMPLETED',
  },
]

let mockDamages = [
  {
    id: '1',
    productId: '1',
    quantity: 2,
    status: 'COMPLETED',
  },
]

/**
 * Recompute inventory for a specific product
 * @param productId - The product ID to recompute inventory for
 */
export async function recomputeInventory(productId: string): Promise<void> {
  try {
    console.log(`Recomputing inventory for product ${productId}`)

    // Get all transactions for this product
    const productPurchases = mockPurchases.filter(
      (p) => p.productId === productId && p.status === 'COMPLETED'
    )
    const productDeliveries = mockDeliveries.filter(
      (d) => d.productId === productId && d.status === 'COMPLETED'
    )
    const productReturns = mockReturns.filter(
      (r) => r.productId === productId && r.status === 'COMPLETED'
    )
    const productDamages = mockDamages.filter(
      (d) => d.productId === productId && d.status === 'COMPLETED'
    )

    // Calculate totals
    const totalPurchased = productPurchases.reduce(
      (sum, p) => sum + p.quantity,
      0
    )
    const totalDelivered = productDeliveries.reduce(
      (sum, d) => sum + d.quantity,
      0
    )
    const totalReturned = productReturns.reduce((sum, r) => sum + r.quantity, 0)
    const totalDamaged = productDamages.reduce((sum, d) => sum + d.quantity, 0)

    // Calculate current stock
    const currentStock =
      totalPurchased - totalDelivered + totalReturned - totalDamaged

    // Update inventory record
    const existingIndex = mockInventory.findIndex(
      (i) => i.productId === productId
    )
    const inventoryRecord = {
      productId,
      totalPurchased,
      totalDelivered,
      totalReturned,
      totalDamaged,
      currentStock,
      lastUpdated: new Date(),
    }

    if (existingIndex >= 0) {
      mockInventory[existingIndex] = inventoryRecord
    } else {
      mockInventory.push(inventoryRecord)
    }

    console.log(`Inventory updated for product ${productId}:`, inventoryRecord)
  } catch (error) {
    console.error(
      `Error recomputing inventory for product ${productId}:`,
      error
    )
    throw error
  }
}

/**
 * Recompute inventory for all products
 */
export async function recomputeAllInventory(): Promise<void> {
  try {
    console.log('Recomputing inventory for all products')

    // Get unique product IDs from all transactions
    const allProductIds = new Set([
      ...mockPurchases.map((p) => p.productId),
      ...mockDeliveries.map((d) => d.productId),
      ...mockReturns.map((r) => r.productId),
      ...mockDamages.map((d) => d.productId),
    ])

    // Recompute inventory for each product
    for (const productId of Array.from(allProductIds)) {
      await recomputeInventory(productId)
    }

    console.log(`Inventory recomputed for ${allProductIds.size} products`)
  } catch (error) {
    console.error('Error recomputing all inventory:', error)
    throw error
  }
}

/**
 * Get current inventory for a product
 * @param productId - The product ID
 */
export async function getInventory(productId: string) {
  const inventory = mockInventory.find((i) => i.productId === productId)
  return inventory || null
}

/**
 * Get inventory for all products
 */
export async function getAllInventory() {
  return mockInventory
}

/**
 * Add a purchase transaction (for testing)
 * @param productId - The product ID
 * @param quantity - The quantity purchased
 */
export async function addPurchase(productId: string, quantity: number) {
  const purchase = {
    id: (mockPurchases.length + 1).toString(),
    productId,
    quantity,
    status: 'COMPLETED' as const,
  }
  mockPurchases.push(purchase)
  await recomputeInventory(productId)
  return purchase
}

/**
 * Add a delivery transaction (for testing)
 * @param productId - The product ID
 * @param quantity - The quantity delivered
 */
export async function addDelivery(productId: string, quantity: number) {
  const delivery = {
    id: (mockDeliveries.length + 1).toString(),
    productId,
    quantity,
    status: 'COMPLETED' as const,
  }
  mockDeliveries.push(delivery)
  await recomputeInventory(productId)
  return delivery
}

/**
 * Add a return transaction (for testing)
 * @param productId - The product ID
 * @param quantity - The quantity returned
 */
export async function addReturn(productId: string, quantity: number) {
  const returnTransaction = {
    id: (mockReturns.length + 1).toString(),
    productId,
    quantity,
    status: 'COMPLETED' as const,
  }
  mockReturns.push(returnTransaction)
  await recomputeInventory(productId)
  return returnTransaction
}

/**
 * Add a damage transaction (for testing)
 * @param productId - The product ID
 * @param quantity - The quantity damaged
 */
export async function addDamage(productId: string, quantity: number) {
  const damage = {
    id: (mockDamages.length + 1).toString(),
    productId,
    quantity,
    status: 'COMPLETED' as const,
  }
  mockDamages.push(damage)
  await recomputeInventory(productId)
  return damage
}

/**
 * Reset all mock data (for testing)
 */
export function resetMockData() {
  mockInventory = []
  mockPurchases = []
  mockDeliveries = []
  mockReturns = []
  mockDamages = []
}
