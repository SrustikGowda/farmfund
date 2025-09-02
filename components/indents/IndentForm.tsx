'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createIndentSchema } from '@/lib/validations/indents'
import { Button } from '@/app/(components)/ui/Button'
import { Input } from '@/app/(components)/ui/Input'
import { Label } from '@/app/(components)/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/(components)/ui/select'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/app/(components)/ui/card'
import { useToast } from '@/hooks/use-toast'

type CreateIndentFormData = {
  purchaseId: string
  farmerId: string
  productId: string
  quantity: number
  indentDate: string
}

// Mock data for dropdowns
const mockPurchases = [
  {
    id: '1',
    farmerName: 'Rajesh Kumar',
    productName: 'Wheat',
    quantity: 100,
    totalAmount: 2550.0,
  },
  {
    id: '2',
    farmerName: 'Suresh Patel',
    productName: 'Rice',
    quantity: 50,
    totalAmount: 1500.0,
  },
]

const mockFarmers = [
  { id: '1', name: 'Rajesh Kumar', code: 'F001' },
  { id: '2', name: 'Suresh Patel', code: 'F002' },
]

const mockProducts = [
  { id: '1', name: 'Wheat', itemCode: 'WHT001', measuringUnit: 'KG' },
  { id: '2', name: 'Rice', itemCode: 'RCE001', measuringUnit: 'KG' },
]

interface IndentFormProps {
  onSuccess?: () => void
  onCancel?: () => void
}

export function IndentForm({ onSuccess, onCancel }: IndentFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const form = useForm<CreateIndentFormData>({
    resolver: zodResolver(createIndentSchema),
    defaultValues: {
      purchaseId: '',
      farmerId: '',
      productId: '',
      quantity: 0,
      indentDate: new Date().toISOString().split('T')[0],
    },
  })

  const onSubmit = async (data: CreateIndentFormData) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/indents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create indent')
      }

      toast({
        title: 'Success',
        description: 'Indent created successfully',
      })

      form.reset()
      onSuccess?.()
    } catch (error) {
      console.error('Indent creation error:', error)
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Failed to create indent',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const selectedPurchase = mockPurchases.find(
    (p) => p.id === form.watch('purchaseId')
  )
  const selectedFarmer = mockFarmers.find(
    (f) => f.id === form.watch('farmerId')
  )
  const selectedProduct = mockProducts.find(
    (p) => p.id === form.watch('productId')
  )

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create New Indent</CardTitle>
        <CardDescription>
          Create a new indent for delivery from an existing purchase.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Purchase Selection */}
            <div className="space-y-2">
              <Label htmlFor="purchaseId">Purchase *</Label>
              <Select
                value={form.watch('purchaseId')}
                onValueChange={(value) => {
                  form.setValue('purchaseId', value)
                  // Auto-fill farmer and product from purchase
                  const purchase = mockPurchases.find((p) => p.id === value)
                  if (purchase) {
                    form.setValue(
                      'farmerId',
                      purchase.farmerName === 'Rajesh Kumar' ? '1' : '2'
                    )
                    form.setValue(
                      'productId',
                      purchase.productName === 'Wheat' ? '1' : '2'
                    )
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a purchase" />
                </SelectTrigger>
                <SelectContent>
                  {mockPurchases.map((purchase) => (
                    <SelectItem key={purchase.id} value={purchase.id}>
                      {purchase.farmerName} - {purchase.productName} (
                      {purchase.quantity} KG)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.purchaseId && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.purchaseId.message}
                </p>
              )}
            </div>

            {/* Farmer Selection */}
            <div className="space-y-2">
              <Label htmlFor="farmerId">Farmer *</Label>
              <Select
                value={form.watch('farmerId')}
                onValueChange={(value) => form.setValue('farmerId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a farmer" />
                </SelectTrigger>
                <SelectContent>
                  {mockFarmers.map((farmer) => (
                    <SelectItem key={farmer.id} value={farmer.id}>
                      {farmer.name} ({farmer.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.farmerId && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.farmerId.message}
                </p>
              )}
            </div>

            {/* Product Selection */}
            <div className="space-y-2">
              <Label htmlFor="productId">Product *</Label>
              <Select
                value={form.watch('productId')}
                onValueChange={(value) => form.setValue('productId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a product" />
                </SelectTrigger>
                <SelectContent>
                  {mockProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name} ({product.itemCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.productId && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.productId.message}
                </p>
              )}
            </div>

            {/* Quantity */}
            <div className="space-y-2">
              <Label htmlFor="quantity">
                Quantity{' '}
                {selectedProduct && `(${selectedProduct.measuringUnit})`} *
              </Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                min="0"
                {...form.register('quantity', { valueAsNumber: true })}
                placeholder="Enter quantity"
              />
              {form.formState.errors.quantity && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.quantity.message}
                </p>
              )}
            </div>

            {/* Indent Date */}
            <div className="space-y-2">
              <Label htmlFor="indentDate">Indent Date *</Label>
              <Input
                id="indentDate"
                type="date"
                {...form.register('indentDate')}
              />
              {form.formState.errors.indentDate && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.indentDate.message}
                </p>
              )}
            </div>
          </div>

          {/* Selected Details Summary */}
          {(selectedPurchase || selectedFarmer || selectedProduct) && (
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <h4 className="font-medium">Indent Summary</h4>
              {selectedPurchase && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Purchase:</span>{' '}
                  {selectedPurchase.farmerName} - {selectedPurchase.productName}{' '}
                  ({selectedPurchase.quantity} KG)
                </div>
              )}
              {selectedFarmer && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Farmer:</span>{' '}
                  {selectedFarmer.name} ({selectedFarmer.code})
                </div>
              )}
              {selectedProduct && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Product:</span>{' '}
                  {selectedProduct.name} ({selectedProduct.itemCode})
                </div>
              )}
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Creating...' : 'Create Indent'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
