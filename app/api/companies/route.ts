import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { assertPermission } from '@/lib/rbac'
import {
  createCompanySchema,
  queryParamsSchema,
  type CreateCompany,
} from '@/lib/validations/master-data'

// Mock data for development - replace with database calls
let companies = [
  {
    id: '1',
    name: 'Farm Fund Inc.',
    code: 'FF001',
    address: '123 Main Street',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    phone: '9876543210',
    email: 'info@farmfund.com',
    gstin: '27AABCF1234Z1Z5',
    pan: 'AABCF1234Z',
    status: 'ACTIVE',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    name: 'Green Harvest Ltd.',
    code: 'GH002',
    address: '456 Agriculture Road',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411001',
    phone: '9876543211',
    email: 'contact@greenharvest.com',
    gstin: '27AABCF5678Z1Z5',
    pan: 'AABCF5678Z',
    status: 'ACTIVE',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
]

// GET /api/companies - List companies with pagination, search, and sort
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

    let filteredCompanies = [...companies]

    // Search
    if (query.search) {
      const searchTerm = query.search.toLowerCase()
      filteredCompanies = filteredCompanies.filter(
        (company) =>
          company.name.toLowerCase().includes(searchTerm) ||
          company.code.toLowerCase().includes(searchTerm) ||
          company.city.toLowerCase().includes(searchTerm) ||
          company.email.toLowerCase().includes(searchTerm)
      )
    }

    // Sort
    if (query.sortBy) {
      filteredCompanies.sort((a, b) => {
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
    const total = filteredCompanies.length
    const startIndex = (query.page - 1) * query.pageSize
    const endIndex = startIndex + query.pageSize
    const paginatedCompanies = filteredCompanies.slice(startIndex, endIndex)

    return NextResponse.json({
      data: paginatedCompanies,
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    })
  } catch (error) {
    console.error('GET /api/companies error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch companies' },
      { status: 500 }
    )
  }
}

// POST /api/companies - Create new company
export async function POST(request: NextRequest) {
  try {
    await assertPermission('canManageCompanies')

    const body = await request.json()
    const validatedData = createCompanySchema.parse(body)

    // Check if company code already exists
    const existingCompany = companies.find((c) => c.code === validatedData.code)
    if (existingCompany) {
      return NextResponse.json(
        { error: 'Company code already exists' },
        { status: 400 }
      )
    }

    const newCompany = {
      id: String(companies.length + 1),
      ...validatedData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    companies.push(newCompany)

    return NextResponse.json(
      { data: newCompany, message: 'Company created successfully' },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/companies error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to create company' },
      { status: 500 }
    )
  }
}
