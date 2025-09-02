'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createDeliverySchema } from '@/lib/validations/deliveries'
import { Button } from '@/app/(components)/ui/Button'
import { Input } from '@/app/(components)/ui/Input'
import { Label } from '@/app/(components)/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/app/(components)/ui/card'
import { useToast } from '@/hooks/use-toast'

type CreateDeliveryFormData = {
  indentId: string
  quantity: number
  deliveryDate: string
  weighmentProof?: string
  dispatchProof?: string
}

interface DeliveryFormProps {
  indentId: string
  indentQuantity: number
  deliveredQuantity: number
  onSuccess?: () => void
  onCancel?: () => void
}

export function DeliveryForm({
  indentId,
  indentQuantity,
  deliveredQuantity,
  onSuccess,
  onCancel,
}: DeliveryFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const remainingQuantity = indentQuantity - deliveredQuantity

  const form = useForm<CreateDeliveryFormData>({
    resolver: zodResolver(createDeliverySchema),
    defaultValues: {
      indentId,
      quantity: 0,
      deliveryDate: new Date().toISOString().split('T')[0],
      weighmentProof: '',
      dispatchProof: '',
    },
  })

  const onSubmit = async (data: CreateDeliveryFormData) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/deliveries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create delivery')
      }

      toast({
        title: 'Success',
        description: 'Delivery created successfully',
      })

      form.reset()
      onSuccess?.()
    } catch (error) {
      console.error('Delivery creation error:', error)
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Failed to create delivery',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const quantity = form.watch('quantity') || 0

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Add Delivery</CardTitle>
        <CardDescription>
          Record a new delivery for this indent. Over-delivery is not allowed.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Quantity */}
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity (KG) *</Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                min="0"
                max={remainingQuantity}
                {...form.register('quantity', { valueAsNumber: true })}
                placeholder={`Max: ${remainingQuantity} KG`}
              />
              {form.formState.errors.quantity && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.quantity.message}
                </p>
              )}
            </div>

            {/* Delivery Date */}
            <div className="space-y-2">
              <Label htmlFor="deliveryDate">Delivery Date *</Label>
              <Input
                id="deliveryDate"
                type="date"
                {...form.register('deliveryDate')}
              />
              {form.formState.errors.deliveryDate && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.deliveryDate.message}
                </p>
              )}
            </div>

            {/* Weighment Proof */}
            <div className="space-y-2">
              <Label htmlFor="weighmentProof">Weighment Proof URL</Label>
              <Input
                id="weighmentProof"
                type="url"
                {...form.register('weighmentProof')}
                placeholder="https://example.com/weighment.pdf"
              />
              {form.formState.errors.weighmentProof && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.weighmentProof.message}
                </p>
              )}
            </div>

            {/* Dispatch Proof */}
            <div className="space-y-2">
              <Label htmlFor="dispatchProof">Dispatch Proof URL</Label>
              <Input
                id="dispatchProof"
                type="url"
                {...form.register('dispatchProof')}
                placeholder="https://example.com/dispatch.pdf"
              />
              {form.formState.errors.dispatchProof && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.dispatchProof.message}
                </p>
              )}
            </div>
          </div>

          {/* Delivery Summary */}
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <h4 className="font-medium">Delivery Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Indent Quantity:</span>{' '}
                {indentQuantity} KG
              </div>
              <div>
                <span className="text-muted-foreground">
                  Already Delivered:
                </span>{' '}
                {deliveredQuantity} KG
              </div>
              <div>
                <span className="text-muted-foreground">Remaining:</span>{' '}
                {remainingQuantity} KG
              </div>
              <div>
                <span className="text-muted-foreground">This Delivery:</span>{' '}
                {quantity} KG
              </div>
            </div>
            {quantity > remainingQuantity && (
              <div className="text-sm text-red-600 font-medium">
                ⚠️ Over-delivery detected! Maximum allowed: {remainingQuantity}{' '}
                KG
              </div>
            )}
          </div>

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
            <Button
              type="submit"
              disabled={
                isLoading || quantity > remainingQuantity || quantity <= 0
              }
            >
              {isLoading ? 'Creating...' : 'Create Delivery'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
