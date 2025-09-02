import { NextRequest, NextResponse } from 'next/server'
import { assertPermission } from '@/lib/rbac'
import { updateProductSchema } from '@/lib/validations/master-data'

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

// PATCH /api/products/[id] - Update product
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await assertPermission('canViewAllCompanies')

    const { id } = await params
    const body = await request.json()
    const validatedData = updateProductSchema.parse({ ...body, id })

    const productIndex = products.findIndex((p) => p.id === id)
    if (productIndex === -1) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    // Check if product itemCode already exists (if being updated)
    if (
      validatedData.itemCode &&
      validatedData.itemCode !== products[productIndex].itemCode
    ) {
      const existingProduct = products.find(
        (p) => p.itemCode === validatedData.itemCode
      )
      if (existingProduct) {
        return NextResponse.json(
          { error: 'Product item code already exists' },
          { status: 400 }
        )
      }
    }

    products[productIndex] = {
      ...products[productIndex],
      ...validatedData,
      updatedAt: new Date(),
    }

    return NextResponse.json({
      data: products[productIndex],
      message: 'Product updated successfully',
    })
  } catch (error) {
    console.error('PATCH /api/products/[id] error:', error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    )
  }
}

// DELETE /api/products/[id] - Delete product
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await assertPermission('canViewAllCompanies')

    const { id } = await params

    const productIndex = products.findIndex((p) => p.id === id)
    if (productIndex === -1) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    products.splice(productIndex, 1)

    return NextResponse.json({
      message: 'Product deleted successfully',
    })
  } catch (error) {
    console.error('DELETE /api/products/[id] error:', error)
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    )
  }
}
