import { NextRequest, NextResponse } from 'next/server'
import { assertPermission } from '@/lib/rbac'
import {
  createPurchaseSchema,
  queryParamsSchema,
} from '@/lib/validations/purchases'
import { recomputeInventory } from '@/lib/inventory'

// Mock data - this should be replaced with database calls
const purchases = [
  {
    id: '1',
    farmerId: '1',
    productId: '1',
    quantity: 100,
    pricePerUnit: 25.5,
    totalAmount: 2550.0,
    purchaseDate: new Date('2024-01-15'),
    executiveId: '2',
    status: 'COMPLETED',
    notes: 'First purchase of the season',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    farmerId: '2',
    productId: '2',
    quantity: 50,
    pricePerUnit: 30.0,
    totalAmount: 1500.0,
    purchaseDate: new Date('2024-01-16'),
    executiveId: '2',
    status: 'COMPLETED',
    notes: 'Quality check passed',
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16'),
  },
]

// GET /api/purchases - List purchases with pagination, search, and sort
export async function GET(request: NextRequest) {
  try {
    await assertPermission('canViewAllCompanies')

    const { searchParams } = new URL(request.url)
    const validatedParams = queryParamsSchema.parse({
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '20',
      search: searchParams.get('search') || '',
      sortBy: searchParams.get('sortBy') || 'purchaseDate',
      sortOrder: searchParams.get('sortOrder') || 'desc',
      farmerId: searchParams.get('farmerId') || '',
      productId: searchParams.get('productId') || '',
      status: searchParams.get('status') || '',
      startDate: searchParams.get('startDate') || '',
      endDate: searchParams.get('endDate') || '',
    })

    let filteredPurchases = [...purchases]

    // Apply search filter
    if (validatedParams.search) {
      const searchTerm = validatedParams.search.toLowerCase()
      filteredPurchases = filteredPurchases.filter((purchase) => {
        // Mock farmer and product data for search
        const farmerName =
          purchase.farmerId === '1' ? 'Rajesh Kumar' : 'Suresh Patel'
        const productName = purchase.productId === '1' ? 'Wheat' : 'Rice'
        return (
          farmerName.toLowerCase().includes(searchTerm) ||
          productName.toLowerCase().includes(searchTerm) ||
          purchase.notes?.toLowerCase().includes(searchTerm)
        )
      })
    }

    // Apply filters
    if (validatedParams.farmerId) {
      filteredPurchases = filteredPurchases.filter(
        (p) => p.farmerId === validatedParams.farmerId
      )
    }
    if (validatedParams.productId) {
      filteredPurchases = filteredPurchases.filter(
        (p) => p.productId === validatedParams.productId
      )
    }
    if (validatedParams.status) {
      filteredPurchases = filteredPurchases.filter(
        (p) => p.status === validatedParams.status
      )
    }
    if (validatedParams.startDate) {
      const startDate = new Date(validatedParams.startDate)
      filteredPurchases = filteredPurchases.filter(
        (p) => p.purchaseDate >= startDate
      )
    }
    if (validatedParams.endDate) {
      const endDate = new Date(validatedParams.endDate)
      filteredPurchases = filteredPurchases.filter(
        (p) => p.purchaseDate <= endDate
      )
    }

    // Apply sorting
    filteredPurchases.sort((a, b) => {
      const aValue = a[validatedParams.sortBy as keyof typeof a]
      const bValue = b[validatedParams.sortBy as keyof typeof b]

      if (validatedParams.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    // Apply pagination
    const page = parseInt(validatedParams.page)
    const limit = parseInt(validatedParams.limit)
    const offset = (page - 1) * limit
    const paginatedPurchases = filteredPurchases.slice(offset, offset + limit)

    // Add mock farmer and product data
    const purchasesWithDetails = paginatedPurchases.map((purchase) => ({
      ...purchase,
      farmer: {
        id: purchase.farmerId,
        name: purchase.farmerId === '1' ? 'Rajesh Kumar' : 'Suresh Patel',
        code: purchase.farmerId === '1' ? 'F001' : 'F002',
      },
      product: {
        id: purchase.productId,
        name: purchase.productId === '1' ? 'Wheat' : 'Rice',
        itemCode: purchase.productId === '1' ? 'WHT001' : 'RCE001',
        measuringUnit: purchase.productId === '1' ? 'KG' : 'KG',
      },
      executive: {
        id: purchase.executiveId,
        name: 'John Executive',
        email: 'john@farmfund.com',
      },
    }))

    return NextResponse.json({
      data: purchasesWithDetails,
      pagination: {
        page,
        limit,
        total: filteredPurchases.length,
        totalPages: Math.ceil(filteredPurchases.length / limit),
      },
    })
  } catch (error) {
    console.error('GET /api/purchases error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to fetch purchases' },
      { status: 500 }
    )
  }
}

// POST /api/purchases - Create new purchase
export async function POST(request: NextRequest) {
  try {
    await assertPermission('canManagePurchases')

    const body = await request.json()
    const validatedData = createPurchaseSchema.parse(body)

    // Calculate total amount
    const totalAmount = validatedData.quantity * validatedData.pricePerUnit

    // Create new purchase
    const newPurchase = {
      id: (purchases.length + 1).toString(),
      ...validatedData,
      notes: validatedData.notes || '',
      totalAmount,
      purchaseDate: new Date(validatedData.purchaseDate),
      status: 'COMPLETED',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    purchases.push(newPurchase)

    // Recompute inventory for the product
    await recomputeInventory(validatedData.productId)

    return NextResponse.json(
      {
        data: newPurchase,
        message: 'Purchase created successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/purchases error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to create purchase' },
      { status: 500 }
    )
  }
}
