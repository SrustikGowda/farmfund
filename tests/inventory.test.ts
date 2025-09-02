import {
  recomputeInventory,
  recomputeAllInventory,
  getInventory,
  getAllInventory,
  addPurchase,
  addDelivery,
  addReturn,
  addDamage,
  resetMockData,
} from '../lib/inventory'

describe('Inventory Math Utilities', () => {
  beforeEach(() => {
    resetMockData()
  })

  describe('recomputeInventory', () => {
    it('should calculate correct inventory for a product with only purchases', async () => {
      // Add purchases
      await addPurchase('1', 100)
      await addPurchase('1', 50)

      // Recompute inventory
      await recomputeInventory('1')

      const inventory = await getInventory('1')
      expect(inventory).toEqual({
        productId: '1',
        totalPurchased: 150,
        totalDelivered: 0,
        totalReturned: 0,
        totalDamaged: 0,
        currentStock: 150,
        lastUpdated: expect.any(Date),
      })
    })

    it('should calculate correct inventory with all transaction types', async () => {
      // Add various transactions
      await addPurchase('1', 100)
      await addDelivery('1', 30)
      await addReturn('1', 5)
      await addDamage('1', 2)

      // Recompute inventory
      await recomputeInventory('1')

      const inventory = await getInventory('1')
      expect(inventory).toEqual({
        productId: '1',
        totalPurchased: 100,
        totalDelivered: 30,
        totalReturned: 5,
        totalDamaged: 2,
        currentStock: 73, // 100 - 30 - 5 - 2
        lastUpdated: expect.any(Date),
      })
    })

    it('should handle negative stock correctly', async () => {
      // Add more deliveries than purchases
      await addPurchase('1', 50)
      await addDelivery('1', 60)

      await recomputeInventory('1')

      const inventory = await getInventory('1')
      expect(inventory?.currentStock).toBe(-10)
    })

    it('should update existing inventory record', async () => {
      // Initial purchase
      await addPurchase('1', 100)
      await recomputeInventory('1')

      // Add more transactions
      await addDelivery('1', 20)
      await recomputeInventory('1')

      const inventory = await getInventory('1')
      expect(inventory?.totalDelivered).toBe(20)
      expect(inventory?.currentStock).toBe(80)
    })
  })

  describe('recomputeAllInventory', () => {
    it('should recompute inventory for all products', async () => {
      // Add transactions for multiple products
      await addPurchase('1', 100)
      await addPurchase('2', 50)
      await addDelivery('1', 20)
      await addReturn('2', 5)

      // Recompute all inventory
      await recomputeAllInventory()

      const allInventory = await getAllInventory()
      expect(allInventory).toHaveLength(2)

      const product1Inventory = allInventory.find((i) => i.productId === '1')
      const product2Inventory = allInventory.find((i) => i.productId === '2')

      expect(product1Inventory?.currentStock).toBe(80) // 100 - 20
      expect(product2Inventory?.currentStock).toBe(55) // 50 + 5 (return adds to stock)
    })

    it('should handle products with no transactions', async () => {
      // Add transaction for one product only
      await addPurchase('1', 100)

      await recomputeAllInventory()

      const allInventory = await getAllInventory()
      expect(allInventory).toHaveLength(1)
      expect(allInventory[0].productId).toBe('1')
    })
  })

  describe('transaction helpers', () => {
    it('should add purchase and update inventory', async () => {
      const purchase = await addPurchase('1', 100)

      expect(purchase).toEqual({
        id: '1',
        productId: '1',
        quantity: 100,
        status: 'COMPLETED',
      })

      const inventory = await getInventory('1')
      expect(inventory?.totalPurchased).toBe(100)
      expect(inventory?.currentStock).toBe(100)
    })

    it('should add delivery and update inventory', async () => {
      await addPurchase('1', 100)
      const delivery = await addDelivery('1', 30)

      expect(delivery).toEqual({
        id: '1',
        productId: '1',
        quantity: 30,
        status: 'COMPLETED',
      })

      const inventory = await getInventory('1')
      expect(inventory?.totalDelivered).toBe(30)
      expect(inventory?.currentStock).toBe(70)
    })

    it('should add return and update inventory', async () => {
      await addPurchase('1', 100)
      await addDelivery('1', 30)
      const returnTransaction = await addReturn('1', 5)

      expect(returnTransaction).toEqual({
        id: '1',
        productId: '1',
        quantity: 5,
        status: 'COMPLETED',
      })

      const inventory = await getInventory('1')
      expect(inventory?.totalReturned).toBe(5)
      expect(inventory?.currentStock).toBe(75) // 100 - 30 + 5
    })

    it('should add damage and update inventory', async () => {
      await addPurchase('1', 100)
      const damage = await addDamage('1', 2)

      expect(damage).toEqual({
        id: '1',
        productId: '1',
        quantity: 2,
        status: 'COMPLETED',
      })

      const inventory = await getInventory('1')
      expect(inventory?.totalDamaged).toBe(2)
      expect(inventory?.currentStock).toBe(98)
    })
  })

  describe('edge cases', () => {
    it('should handle zero quantities', async () => {
      await addPurchase('1', 0)
      await recomputeInventory('1')

      const inventory = await getInventory('1')
      expect(inventory?.currentStock).toBe(0)
    })

    it('should handle multiple transactions of same type', async () => {
      await addPurchase('1', 50)
      await addPurchase('1', 30)
      await addPurchase('1', 20)

      await recomputeInventory('1')

      const inventory = await getInventory('1')
      expect(inventory?.totalPurchased).toBe(100)
      expect(inventory?.currentStock).toBe(100)
    })

    it('should handle complex transaction sequence', async () => {
      // Complex scenario: multiple transactions in sequence
      await addPurchase('1', 100)
      await addDelivery('1', 20)
      await addPurchase('1', 50)
      await addReturn('1', 5)
      await addDamage('1', 2)
      await addDelivery('1', 30)

      await recomputeInventory('1')

      const inventory = await getInventory('1')
      expect(inventory?.totalPurchased).toBe(150)
      expect(inventory?.totalDelivered).toBe(50)
      expect(inventory?.totalReturned).toBe(5)
      expect(inventory?.totalDamaged).toBe(2)
      expect(inventory?.currentStock).toBe(103) // 150 - 50 + 5 - 2
    })
  })

  describe('getInventory', () => {
    it('should return null for non-existent product', async () => {
      const inventory = await getInventory('999')
      expect(inventory).toBeNull()
    })

    it('should return correct inventory for existing product', async () => {
      await addPurchase('1', 100)
      await recomputeInventory('1')

      const inventory = await getInventory('1')
      expect(inventory?.productId).toBe('1')
      expect(inventory?.currentStock).toBe(100)
    })
  })

  describe('getAllInventory', () => {
    it('should return empty array when no inventory exists', async () => {
      const allInventory = await getAllInventory()
      expect(allInventory).toEqual([])
    })

    it('should return all inventory records', async () => {
      await addPurchase('1', 100)
      await addPurchase('2', 50)
      await recomputeAllInventory()

      const allInventory = await getAllInventory()
      expect(allInventory).toHaveLength(2)
      expect(allInventory.map((i) => i.productId)).toEqual(['1', '2'])
    })
  })
})
