import { NextRequest, NextResponse } from 'next/server'
import { assertPermission } from '@/lib/rbac'
import { updateCompanySchema } from '@/lib/validations/master-data'

// Mock data - this should be replaced with database calls
const companies = [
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

// PATCH /api/companies/[id] - Update company
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await assertPermission('canManageCompanies')

    const { id } = await params
    const body = await request.json()
    const validatedData = updateCompanySchema.parse({ ...body, id })

    const companyIndex = companies.findIndex((c) => c.id === id)
    if (companyIndex === -1) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    // Check if company code already exists (if being updated)
    if (
      validatedData.code &&
      validatedData.code !== companies[companyIndex].code
    ) {
      const existingCompany = companies.find(
        (c) => c.code === validatedData.code
      )
      if (existingCompany) {
        return NextResponse.json(
          { error: 'Company code already exists' },
          { status: 400 }
        )
      }
    }

    companies[companyIndex] = {
      ...companies[companyIndex],
      ...validatedData,
      updatedAt: new Date(),
    }

    return NextResponse.json({
      data: companies[companyIndex],
      message: 'Company updated successfully',
    })
  } catch (error) {
    console.error('PATCH /api/companies/[id] error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to update company' },
      { status: 500 }
    )
  }
}

// DELETE /api/companies/[id] - Delete company
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await assertPermission('canManageCompanies')

    const { id } = await params

    const companyIndex = companies.findIndex((c) => c.id === id)
    if (companyIndex === -1) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 })
    }

    companies.splice(companyIndex, 1)

    return NextResponse.json({
      message: 'Company deleted successfully',
    })
  } catch (error) {
    console.error('DELETE /api/companies/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to delete company' },
      { status: 500 }
    )
  }
}
