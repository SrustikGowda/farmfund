import { NextRequest, NextResponse } from 'next/server'
import { assertPermission } from '@/lib/rbac'
import {
  createIndentSchema,
  queryParamsSchema,
} from '@/lib/validations/indents'

// Mock data - this should be replaced with database calls
const indents = [
  {
    id: '1',
    purchaseId: '1',
    farmerId: '1',
    productId: '1',
    quantity: 100,
    status: 'APPROVED',
    companyId: '1',
    userId: '2',
    indentDate: new Date('2024-01-15'),
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    purchaseId: '2',
    farmerId: '2',
    productId: '2',
    quantity: 50,
    status: 'IN_PROGRESS',
    companyId: '1',
    userId: '2',
    indentDate: new Date('2024-01-16'),
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16'),
  },
]

// Mock deliveries data
const deliveries = [
  {
    id: '1',
    indentId: '1',
    purchaseId: '1',
    farmerId: '1',
    productId: '1',
    quantity: 30,
    status: 'COMPLETED',
    companyId: '1',
    userId: '2',
    deliveryDate: new Date('2024-01-17'),
    weighmentProof: 'https://example.com/weighment1.pdf',
    dispatchProof: 'https://example.com/dispatch1.pdf',
    createdAt: new Date('2024-01-17'),
    updatedAt: new Date('2024-01-17'),
  },
  {
    id: '2',
    indentId: '1',
    purchaseId: '1',
    farmerId: '1',
    productId: '1',
    quantity: 40,
    status: 'COMPLETED',
    companyId: '1',
    userId: '2',
    deliveryDate: new Date('2024-01-18'),
    weighmentProof: 'https://example.com/weighment2.pdf',
    dispatchProof: 'https://example.com/dispatch2.pdf',
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18'),
  },
]

// GET /api/indents - List indents with pagination, search, and sort
export async function GET(request: NextRequest) {
  try {
    await assertPermission('canViewAllCompanies')

    const { searchParams } = new URL(request.url)
    const validatedParams = queryParamsSchema.parse({
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '20',
      search: searchParams.get('search') || '',
      sortBy: searchParams.get('sortBy') || 'indentDate',
      sortOrder: searchParams.get('sortOrder') || 'desc',
      farmerId: searchParams.get('farmerId') || '',
      productId: searchParams.get('productId') || '',
      status: searchParams.get('status') || '',
      startDate: searchParams.get('startDate') || '',
      endDate: searchParams.get('endDate') || '',
    })

    let filteredIndents = [...indents]

    // Apply search filter
    if (validatedParams.search) {
      const searchTerm = validatedParams.search.toLowerCase()
      filteredIndents = filteredIndents.filter((indent) => {
        // Mock farmer and product data for search
        const farmerName =
          indent.farmerId === '1' ? 'Rajesh Kumar' : 'Suresh Patel'
        const productName = indent.productId === '1' ? 'Wheat' : 'Rice'
        return (
          farmerName.toLowerCase().includes(searchTerm) ||
          productName.toLowerCase().includes(searchTerm) ||
          indent.status.toLowerCase().includes(searchTerm)
        )
      })
    }

    // Apply filters
    if (validatedParams.farmerId) {
      filteredIndents = filteredIndents.filter(
        (i) => i.farmerId === validatedParams.farmerId
      )
    }
    if (validatedParams.productId) {
      filteredIndents = filteredIndents.filter(
        (i) => i.productId === validatedParams.productId
      )
    }
    if (validatedParams.status) {
      filteredIndents = filteredIndents.filter(
        (i) => i.status === validatedParams.status
      )
    }
    if (validatedParams.startDate) {
      const startDate = new Date(validatedParams.startDate)
      filteredIndents = filteredIndents.filter((i) => i.indentDate >= startDate)
    }
    if (validatedParams.endDate) {
      const endDate = new Date(validatedParams.endDate)
      filteredIndents = filteredIndents.filter((i) => i.indentDate <= endDate)
    }

    // Apply sorting
    filteredIndents.sort((a, b) => {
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
    const paginatedIndents = filteredIndents.slice(offset, offset + limit)

    // Add mock farmer and product data
    const indentsWithDetails = paginatedIndents.map((indent) => {
      const indentDeliveries = deliveries.filter(
        (d) => d.indentId === indent.id
      )
      const deliveredQuantity = indentDeliveries.reduce(
        (sum, d) => sum + d.quantity,
        0
      )
      const remainingQuantity = indent.quantity - deliveredQuantity

      return {
        ...indent,
        farmer: {
          id: indent.farmerId,
          name: indent.farmerId === '1' ? 'Rajesh Kumar' : 'Suresh Patel',
          code: indent.farmerId === '1' ? 'F001' : 'F002',
        },
        product: {
          id: indent.productId,
          name: indent.productId === '1' ? 'Wheat' : 'Rice',
          itemCode: indent.productId === '1' ? 'WHT001' : 'RCE001',
          measuringUnit: indent.productId === '1' ? 'KG' : 'KG',
        },
        user: {
          id: indent.userId,
          name: 'John Executive',
          email: 'john@farmfund.com',
        },
        deliveredQuantity,
        remainingQuantity,
        deliveryCount: indentDeliveries.length,
      }
    })

    return NextResponse.json({
      data: indentsWithDetails,
      pagination: {
        page,
        limit,
        total: filteredIndents.length,
        totalPages: Math.ceil(filteredIndents.length / limit),
      },
    })
  } catch (error) {
    console.error('GET /api/indents error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to fetch indents' },
      { status: 500 }
    )
  }
}

// POST /api/indents - Create new indent
export async function POST(request: NextRequest) {
  try {
    await assertPermission('canManageIndents')

    const body = await request.json()
    const validatedData = createIndentSchema.parse(body)

    // Create new indent
    const newIndent = {
      id: (indents.length + 1).toString(),
      ...validatedData,
      indentDate: new Date(validatedData.indentDate),
      status: 'DRAFT',
      companyId: '1', // Mock company ID
      userId: '1', // Mock user ID
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    indents.push(newIndent)

    return NextResponse.json(
      {
        data: newIndent,
        message: 'Indent created successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/indents error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to create indent' },
      { status: 500 }
    )
  }
}
