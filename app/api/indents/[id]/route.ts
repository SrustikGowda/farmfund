import { NextRequest, NextResponse } from 'next/server'
import { assertPermission } from '@/lib/rbac'
import { updateIndentSchema } from '@/lib/validations/indents'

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

// GET /api/indents/[id] - Get specific indent
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await assertPermission('canViewAllCompanies')

    const { id } = await params
    const indent = indents.find((i) => i.id === id)

    if (!indent) {
      return NextResponse.json({ error: 'Indent not found' }, { status: 404 })
    }

    // Add mock details
    const indentWithDetails = {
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
    }

    return NextResponse.json({
      data: indentWithDetails,
    })
  } catch (error) {
    console.error('GET /api/indents/[id] error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to fetch indent' },
      { status: 500 }
    )
  }
}

// PATCH /api/indents/[id] - Update indent
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await assertPermission('canManageIndents')

    const { id } = await params
    const body = await request.json()
    const validatedData = updateIndentSchema.parse({ ...body, id })

    const indentIndex = indents.findIndex((i) => i.id === id)
    if (indentIndex === -1) {
      return NextResponse.json({ error: 'Indent not found' }, { status: 404 })
    }

    indents[indentIndex] = {
      ...indents[indentIndex],
      ...validatedData,
      indentDate: validatedData.indentDate
        ? new Date(validatedData.indentDate)
        : indents[indentIndex].indentDate,
      updatedAt: new Date(),
    }

    return NextResponse.json({
      data: indents[indentIndex],
      message: 'Indent updated successfully',
    })
  } catch (error) {
    console.error('PATCH /api/indents/[id] error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to update indent' },
      { status: 500 }
    )
  }
}

// DELETE /api/indents/[id] - Delete indent
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await assertPermission('canManageIndents')

    const { id } = await params

    const indentIndex = indents.findIndex((i) => i.id === id)
    if (indentIndex === -1) {
      return NextResponse.json({ error: 'Indent not found' }, { status: 404 })
    }

    // Check if indent has deliveries
    const hasDeliveries = false // In real implementation, check deliveries table
    if (hasDeliveries) {
      return NextResponse.json(
        { error: 'Cannot delete indent with existing deliveries' },
        { status: 400 }
      )
    }

    indents.splice(indentIndex, 1)

    return NextResponse.json({
      message: 'Indent deleted successfully',
    })
  } catch (error) {
    console.error('DELETE /api/indents/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to delete indent' },
      { status: 500 }
    )
  }
}
