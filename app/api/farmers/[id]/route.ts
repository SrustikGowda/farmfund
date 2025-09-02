import { NextRequest, NextResponse } from 'next/server'
import { assertPermission } from '@/lib/rbac'
import { updateFarmerSchema } from '@/lib/validations/master-data'

// Mock data - this should be replaced with database calls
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

// PATCH /api/farmers/[id] - Update farmer
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await assertPermission('canViewAllCompanies')

    const { id } = await params
    const body = await request.json()
    const validatedData = updateFarmerSchema.parse({ ...body, id })

    const farmerIndex = farmers.findIndex((f) => f.id === id)
    if (farmerIndex === -1) {
      return NextResponse.json({ error: 'Farmer not found' }, { status: 404 })
    }

    // Check if farmer code already exists (if being updated)
    if (
      validatedData.code &&
      validatedData.code !== farmers[farmerIndex].code
    ) {
      const existingFarmer = farmers.find((f) => f.code === validatedData.code)
      if (existingFarmer) {
        return NextResponse.json(
          { error: 'Farmer code already exists' },
          { status: 400 }
        )
      }
    }

    farmers[farmerIndex] = {
      ...farmers[farmerIndex],
      ...validatedData,
      updatedAt: new Date(),
    }

    return NextResponse.json({
      data: farmers[farmerIndex],
      message: 'Farmer updated successfully',
    })
  } catch (error) {
    console.error('PATCH /api/farmers/[id] error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to update farmer' },
      { status: 500 }
    )
  }
}

// DELETE /api/farmers/[id] - Delete farmer
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await assertPermission('canViewAllCompanies')

    const { id } = await params

    const farmerIndex = farmers.findIndex((f) => f.id === id)
    if (farmerIndex === -1) {
      return NextResponse.json({ error: 'Farmer not found' }, { status: 404 })
    }

    farmers.splice(farmerIndex, 1)

    return NextResponse.json({
      message: 'Farmer deleted successfully',
    })
  } catch (error) {
    console.error('DELETE /api/farmers/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to delete farmer' },
      { status: 500 }
    )
  }
}
