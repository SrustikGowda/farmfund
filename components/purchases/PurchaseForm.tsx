'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createPurchaseSchema } from '@/lib/validations/purchases'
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
import { Textarea } from '@/app/(components)/ui/textarea'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/app/(components)/ui/card'
import { useToast } from '@/hooks/use-toast'

type CreatePurchaseFormData = {
  farmerId: string
  productId: string
  quantity: number
  pricePerUnit: number
  purchaseDate: string
  executiveId: string
  notes?: string
}

// Mock data for dropdowns
const mockFarmers = [
  { id: '1', name: 'Rajesh Kumar', code: 'F001' },
  { id: '2', name: 'Suresh Patel', code: 'F002' },
  { id: '3', name: 'Amit Singh', code: 'F003' },
]

const mockProducts = [
  { id: '1', name: 'Wheat', itemCode: 'WHT001', measuringUnit: 'KG' },
  { id: '2', name: 'Rice', itemCode: 'RCE001', measuringUnit: 'KG' },
  { id: '3', name: 'Corn', itemCode: 'CRN001', measuringUnit: 'KG' },
]

const mockExecutives = [
  { id: '1', name: 'John Executive', email: 'john@farmfund.com' },
  { id: '2', name: 'Jane Manager', email: 'jane@farmfund.com' },
  { id: '3', name: 'Bob Supervisor', email: 'bob@farmfund.com' },
]

interface PurchaseFormProps {
  onSuccess?: () => void
  onCancel?: () => void
}

export function PurchaseForm({ onSuccess, onCancel }: PurchaseFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const form = useForm<CreatePurchaseFormData>({
    resolver: zodResolver(createPurchaseSchema),
    defaultValues: {
      farmerId: '',
      productId: '',
      quantity: 0,
      pricePerUnit: 0,
      purchaseDate: new Date().toISOString().split('T')[0],
      executiveId: '',
      notes: '',
    },
  })

  const onSubmit = async (data: CreatePurchaseFormData) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/purchases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create purchase')
      }

      toast({
        title: 'Success',
        description: 'Purchase created successfully',
      })

      form.reset()
      onSuccess?.()
    } catch (error) {
      console.error('Purchase creation error:', error)
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Failed to create purchase',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const selectedProduct = mockProducts.find(
    (p) => p.id === form.watch('productId')
  )
  const selectedFarmer = mockFarmers.find(
    (f) => f.id === form.watch('farmerId')
  )
  const selectedExecutive = mockExecutives.find(
    (e) => e.id === form.watch('executiveId')
  )

  const quantity = form.watch('quantity') || 0
  const pricePerUnit = form.watch('pricePerUnit') || 0
  const totalAmount = quantity * pricePerUnit

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create New Purchase</CardTitle>
        <CardDescription>
          Record a new purchase from a farmer. This will automatically update
          inventory levels.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

            {/* Price Per Unit */}
            <div className="space-y-2">
              <Label htmlFor="pricePerUnit">Price Per Unit (₹) *</Label>
              <Input
                id="pricePerUnit"
                type="number"
                step="0.01"
                min="0"
                {...form.register('pricePerUnit', { valueAsNumber: true })}
                placeholder="Enter price per unit"
              />
              {form.formState.errors.pricePerUnit && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.pricePerUnit.message}
                </p>
              )}
            </div>

            {/* Purchase Date */}
            <div className="space-y-2">
              <Label htmlFor="purchaseDate">Purchase Date *</Label>
              <Input
                id="purchaseDate"
                type="date"
                {...form.register('purchaseDate')}
              />
              {form.formState.errors.purchaseDate && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.purchaseDate.message}
                </p>
              )}
            </div>

            {/* Executive */}
            <div className="space-y-2">
              <Label htmlFor="executiveId">Executive *</Label>
              <Select
                value={form.watch('executiveId')}
                onValueChange={(value) => form.setValue('executiveId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an executive" />
                </SelectTrigger>
                <SelectContent>
                  {mockExecutives.map((executive) => (
                    <SelectItem key={executive.id} value={executive.id}>
                      {executive.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.executiveId && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.executiveId.message}
                </p>
              )}
            </div>
          </div>

          {/* Total Amount Display */}
          {(quantity > 0 || pricePerUnit > 0) && (
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Amount:</span>
                <span className="text-lg font-bold">
                  ₹{totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                {quantity} × ₹{pricePerUnit.toFixed(2)} per unit
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...form.register('notes')}
              placeholder="Additional notes about this purchase..."
              rows={3}
            />
            {form.formState.errors.notes && (
              <p className="text-sm text-red-500">
                {form.formState.errors.notes.message}
              </p>
            )}
          </div>

          {/* Selected Details Summary */}
          {(selectedFarmer || selectedProduct || selectedExecutive) && (
            <div className="p-4 bg-muted rounded-lg space-y-2">
              <h4 className="font-medium">Purchase Summary</h4>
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
              {selectedExecutive && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Executive:</span>{' '}
                  {selectedExecutive.name}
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
              {isLoading ? 'Creating...' : 'Create Purchase'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
