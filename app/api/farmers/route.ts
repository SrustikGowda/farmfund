import { NextRequest, NextResponse } from 'next/server'
import { assertPermission } from '@/lib/rbac'
import {
  createFarmerSchema,
  queryParamsSchema,
} from '@/lib/validations/master-data'

// Mock data for development - replace with database calls
const farmers = [
  {
    id: '1',
    name: 'Rajesh Kumar',
    code: 'F001',
    phone: '9876543210',
    email: 'rajesh@example.com',
    address: 'Village Road 1',
    village: 'Village A',
    district: 'District A',
    state: 'Maharashtra',
    pincode: '400001',
    bankName: 'State Bank of India',
    bankAccount: '1234567890',
    bankIfsc: 'SBIN0001234',
    status: 'ACTIVE',
    companyId: '1',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    name: 'Suresh Patel',
    code: 'F002',
    phone: '9876543211',
    email: 'suresh@example.com',
    address: 'Village Road 2',
    village: 'Village B',
    district: 'District B',
    state: 'Maharashtra',
    pincode: '411001',
    bankName: 'HDFC Bank',
    bankAccount: '0987654321',
    bankIfsc: 'HDFC0001234',
    status: 'ACTIVE',
    companyId: '1',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
]

// GET /api/farmers - List farmers with pagination, search, and sort
export async function GET(request: NextRequest) {
  try {
    await assertPermission('canViewAllCompanies')

    const { searchParams } = new URL(request.url)
    const query = queryParamsSchema.parse({
      page: searchParams.get('page'),
      pageSize: searchParams.get('pageSize'),
      search: searchParams.get('search'),
      sortBy: searchParams.get('sortBy'),
      sortOrder: searchParams.get('sortOrder'),
    })

    let filteredFarmers = [...farmers]

    // Search
    if (query.search) {
      const searchTerm = query.search.toLowerCase()
      filteredFarmers = filteredFarmers.filter(
        (farmer) =>
          farmer.name.toLowerCase().includes(searchTerm) ||
          farmer.code.toLowerCase().includes(searchTerm) ||
          farmer.village.toLowerCase().includes(searchTerm) ||
          farmer.phone.includes(searchTerm)
      )
    }

    // Sort
    if (query.sortBy) {
      filteredFarmers.sort((a, b) => {
        const aValue = a[query.sortBy as keyof typeof a]
        const bValue = b[query.sortBy as keyof typeof b]

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return query.sortOrder === 'desc'
            ? bValue.localeCompare(aValue)
            : aValue.localeCompare(bValue)
        }

        return 0
      })
    }

    // Pagination
    const total = filteredFarmers.length
    const startIndex = (query.page - 1) * query.pageSize
    const endIndex = startIndex + query.pageSize
    const paginatedFarmers = filteredFarmers.slice(startIndex, endIndex)

    return NextResponse.json({
      data: paginatedFarmers,
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    })
  } catch (error) {
    console.error('GET /api/farmers error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch farmers' },
      { status: 500 }
    )
  }
}

// POST /api/farmers - Create new farmer
export async function POST(request: NextRequest) {
  try {
    await assertPermission('canViewAllCompanies')

    const body = await request.json()
    const validatedData = createFarmerSchema.parse(body)

    // Check if farmer code already exists
    const existingFarmer = farmers.find((f) => f.code === validatedData.code)
    if (existingFarmer) {
      return NextResponse.json(
        { error: 'Farmer code already exists' },
        { status: 400 }
      )
    }

    const newFarmer = {
      id: String(farmers.length + 1),
      ...validatedData,
      email: validatedData.email || '',
      bankName: validatedData.bankName || '',
      bankAccount: validatedData.bankAccount || '',
      bankIfsc: validatedData.bankIfsc || '',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    farmers.push(newFarmer)

    return NextResponse.json(
      { data: newFarmer, message: 'Farmer created successfully' },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/farmers error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to create farmer' },
      { status: 500 }
    )
  }
}
