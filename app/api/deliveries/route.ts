import { NextRequest, NextResponse } from 'next/server'
import { assertPermission } from '@/lib/rbac'
import { createDeliverySchema } from '@/lib/validations/deliveries'

// Mock data - this should be replaced with database calls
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

// POST /api/deliveries - Create new delivery
export async function POST(request: NextRequest) {
  try {
    await assertPermission('canManageDeliveries')

    const body = await request.json()
    const validatedData = createDeliverySchema.parse(body)

    // Get the indent
    const indent = indents.find((i) => i.id === validatedData.indentId)
    if (!indent) {
      return NextResponse.json({ error: 'Indent not found' }, { status: 404 })
    }

    // Check if indent is approved or in progress
    if (!['APPROVED', 'IN_PROGRESS'].includes(indent.status)) {
      return NextResponse.json(
        {
          error:
            'Cannot create delivery for indent with status: ' + indent.status,
        },
        { status: 400 }
      )
    }

    // Calculate total delivered quantity for this indent
    const indentDeliveries = deliveries.filter(
      (d) => d.indentId === validatedData.indentId
    )
    const totalDelivered = indentDeliveries.reduce(
      (sum, d) => sum + d.quantity,
      0
    )
    const remainingQuantity = indent.quantity - totalDelivered

    // Check for over-delivery
    if (validatedData.quantity > remainingQuantity) {
      return NextResponse.json(
        {
          error: `Over-delivery detected. Remaining quantity: ${remainingQuantity} ${indent.productId === '1' ? 'KG' : 'KG'}, Attempted: ${validatedData.quantity} ${indent.productId === '1' ? 'KG' : 'KG'}`,
        },
        { status: 400 }
      )
    }

    // Create new delivery
    const newDelivery = {
      id: (deliveries.length + 1).toString(),
      indentId: validatedData.indentId,
      purchaseId: indent.purchaseId,
      farmerId: indent.farmerId,
      productId: indent.productId,
      quantity: validatedData.quantity,
      status: 'COMPLETED',
      companyId: indent.companyId,
      userId: indent.userId,
      deliveryDate: new Date(validatedData.deliveryDate),
      weighmentProof: validatedData.weighmentProof || '',
      dispatchProof: validatedData.dispatchProof || '',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    deliveries.push(newDelivery)

    // Update indent status if fully delivered
    if (totalDelivered + validatedData.quantity >= indent.quantity) {
      const indentIndex = indents.findIndex(
        (i) => i.id === validatedData.indentId
      )
      if (indentIndex !== -1) {
        indents[indentIndex].status = 'COMPLETED'
        indents[indentIndex].updatedAt = new Date()
      }
    } else if (indent.status === 'APPROVED') {
      // Update to IN_PROGRESS if first delivery
      const indentIndex = indents.findIndex(
        (i) => i.id === validatedData.indentId
      )
      if (indentIndex !== -1) {
        indents[indentIndex].status = 'IN_PROGRESS'
        indents[indentIndex].updatedAt = new Date()
      }
    }

    return NextResponse.json(
      {
        data: newDelivery,
        message: 'Delivery created successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST /api/deliveries error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to create delivery' },
      { status: 500 }
    )
  }
}

// GET /api/deliveries - List deliveries for an indent
export async function GET(request: NextRequest) {
  try {
    await assertPermission('canViewAllCompanies')

    const { searchParams } = new URL(request.url)
    const indentId = searchParams.get('indentId')

    if (!indentId) {
      return NextResponse.json(
        { error: 'indentId parameter is required' },
        { status: 400 }
      )
    }

    const indentDeliveries = deliveries.filter((d) => d.indentId === indentId)

    // Add mock details
    const deliveriesWithDetails = indentDeliveries.map((delivery) => ({
      ...delivery,
      farmer: {
        id: delivery.farmerId,
        name: delivery.farmerId === '1' ? 'Rajesh Kumar' : 'Suresh Patel',
        code: delivery.farmerId === '1' ? 'F001' : 'F002',
      },
      product: {
        id: delivery.productId,
        name: delivery.productId === '1' ? 'Wheat' : 'Rice',
        itemCode: delivery.productId === '1' ? 'WHT001' : 'RCE001',
        measuringUnit: delivery.productId === '1' ? 'KG' : 'KG',
      },
      user: {
        id: delivery.userId,
        name: 'John Executive',
        email: 'john@farmfund.com',
      },
    }))

    return NextResponse.json({
      data: deliveriesWithDetails,
    })
  } catch (error) {
    console.error('GET /api/deliveries error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to fetch deliveries' },
      { status: 500 }
    )
  }
}
