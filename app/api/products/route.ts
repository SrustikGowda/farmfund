import { NextRequest, NextResponse } from 'next/server'
import { assertPermission } from '@/lib/rbac'
import {
  createProductSchema,
  queryParamsSchema,
} from '@/lib/validations/master-data'

// Mock data - this should be replaced with database calls
const products = [
  {
    id: '1',
    name: 'Urea Fertilizer',
    itemCode: 'P001',
    description: 'High-quality urea fertilizer for crops',
    measuringUnit: 'KG',
    price: 50.0,
    status: 'ACTIVE',
    companyId: '1',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    name: 'NPK Fertilizer',
    itemCode: 'P002',
    description: 'Balanced NPK fertilizer blend',
    measuringUnit: 'KG',
    price: 75.0,
    status: 'ACTIVE',
    companyId: '1',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
  {
    id: '3',
    name: 'Pesticide Spray',
    itemCode: 'P003',
    description: 'Organic pesticide spray solution',
    measuringUnit: 'L',
    price: 120.0,
    status: 'ACTIVE',
    companyId: '1',
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03'),
  },
]

// GET /api/products - List products with pagination, search, sort
export async function GET(request: NextRequest) {
  try {
    await assertPermission('canViewAllCompanies')

    const { searchParams } = new URL(request.url)
    const query = Object.fromEntries(searchParams.entries())
    const validatedQuery = queryParamsSchema.parse(query)

    const {
      page = 1,
      pageSize = 20,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = validatedQuery

    let filteredProducts = [...products]

    // Search functionality
    if (search) {
      const searchLower = search.toLowerCase()
      filteredProducts = filteredProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(searchLower) ||
          product.itemCode.toLowerCase().includes(searchLower) ||
          product.description.toLowerCase().includes(searchLower)
      )
    }

    // Sorting
    filteredProducts.sort((a, b) => {
      const aValue = a[sortBy as keyof typeof a]
      const bValue = b[sortBy as keyof typeof b]

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortOrder === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue)
      }

      if (aValue instanceof Date && bValue instanceof Date) {
        return sortOrder === 'asc'
          ? aValue.getTime() - bValue.getTime()
          : bValue.getTime() - aValue.getTime()
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortOrder === 'asc' ? aValue - bValue : bValue - aValue
      }

      return 0
    })

    // Pagination
    const startIndex = (page - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex)

    return NextResponse.json({
      data: paginatedProducts,
      pagination: {
        page,
        limit: pageSize,
        total: filteredProducts.length,
        totalPages: Math.ceil(filteredProducts.length / pageSize),
      },
    })
  } catch (error) {
    console.error('GET /api/products error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

// POST /api/products - Create new product
export async function POST(request: NextRequest) {
  try {
    await assertPermission('canViewAllCompanies')

    const body = await request.json()
    const validatedData = createProductSchema.parse(body)

    // Check if product itemCode already exists
    const existingProduct = products.find(
      (p) => p.itemCode === validatedData.itemCode
    )
    if (existingProduct) {
      return NextResponse.json(
        { error: 'Product item code already exists' },
        { status: 400 }
      )
    }

    const newProduct = {
      id: (products.length + 1).toString(),
      ...validatedData,
      description: validatedData.description || '',
      status: 'ACTIVE',
      companyId: '1', // Mock company ID
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    products.push(newProduct)

    return NextResponse.json(
      {
        data: newProduct,
        message: 'Product created successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/products error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}
