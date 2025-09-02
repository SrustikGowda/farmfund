'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/app/(components)/ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/app/(components)/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/app/(components)/ui/dialog'
import { Badge } from '@/app/(components)/ui/Badge'
import { DataTable, DataTableColumn } from '@/app/(components)/ui/data-table'
import { DeliveryForm } from '@/components/deliveries/DeliveryForm'
import { useToast } from '@/hooks/use-toast'
import { IndentWithDetails } from '@/lib/validations/indents'
import { DeliveryWithDetails } from '@/lib/validations/deliveries'
import { ArrowLeft, Truck } from 'lucide-react'

export default function IndentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()

  const [indent, setIndent] = useState<IndentWithDetails | null>(null)
  const [deliveries, setDeliveries] = useState<DeliveryWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [isDeliveryFormOpen, setIsDeliveryFormOpen] = useState(false)

  const indentId = params.id as string

  // Fetch indent details
  const fetchIndent = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/indents/${indentId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch indent')
      }
      const data = await response.json()
      setIndent(data.data)
    } catch (error) {
      console.error('Error fetching indent:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch indent details',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  // Fetch deliveries for this indent
  const fetchDeliveries = async () => {
    try {
      const response = await fetch(`/api/deliveries?indentId=${indentId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch deliveries')
      }
      const data = await response.json()
      setDeliveries(data.data)
    } catch (error) {
      console.error('Error fetching deliveries:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch deliveries',
        variant: 'destructive',
      })
    }
  }

  useEffect(() => {
    if (indentId) {
      fetchIndent()
      fetchDeliveries()
    }
  }, [indentId])

  const handleDeliveryCreated = () => {
    setIsDeliveryFormOpen(false)
    fetchDeliveries()
    fetchIndent() // Refresh indent to update progress
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!indent) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Indent not found</div>
      </div>
    )
  }

  const progressPercentage = (indent.deliveredQuantity / indent.quantity) * 100

  // Define delivery table columns
  const deliveryColumns: DataTableColumn<DeliveryWithDetails>[] = [
    {
      key: 'id',
      label: 'ID',
      render: (value) => <span className="font-mono text-sm">{value}</span>,
    },
    {
      key: 'quantity',
      label: 'Quantity',
      render: (value, row) => (
        <span>
          {value} {row.product.measuringUnit}
        </span>
      ),
    },
    {
      key: 'deliveryDate',
      label: 'Delivery Date',
      render: (value) => <span>{new Date(value).toLocaleDateString()}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <Badge
          variant={
            value === 'COMPLETED'
              ? 'default'
              : value === 'IN_TRANSIT'
                ? 'secondary'
                : 'destructive'
          }
        >
          {value}
        </Badge>
      ),
    },
    {
      key: 'weighmentProof',
      label: 'Weighment Proof',
      render: (value) => (
        <span className="text-sm text-muted-foreground">
          {value ? '✓ Uploaded' : 'Not provided'}
        </span>
      ),
    },
    {
      key: 'dispatchProof',
      label: 'Dispatch Proof',
      render: (value) => (
        <span className="text-sm text-muted-foreground">
          {value ? '✓ Uploaded' : 'Not provided'}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Indent #{indent.id}
            </h1>
            <p className="text-muted-foreground">
              {indent.farmer.name} - {indent.product.name}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge
            variant={
              indent.status === 'COMPLETED'
                ? 'default'
                : indent.status === 'APPROVED'
                  ? 'secondary'
                  : indent.status === 'IN_PROGRESS'
                    ? 'outline'
                    : 'destructive'
            }
          >
            {indent.status}
          </Badge>
          {indent.status === 'APPROVED' || indent.status === 'IN_PROGRESS' ? (
            <Dialog
              open={isDeliveryFormOpen}
              onOpenChange={setIsDeliveryFormOpen}
            >
              <DialogTrigger asChild>
                <Button>
                  <Truck className="h-4 w-4 mr-2" />
                  Add Delivery
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add Delivery</DialogTitle>
                </DialogHeader>
                <DeliveryForm
                  indentId={indent.id}
                  indentQuantity={indent.quantity}
                  deliveredQuantity={indent.deliveredQuantity}
                  onSuccess={handleDeliveryCreated}
                  onCancel={() => setIsDeliveryFormOpen(false)}
                />
              </DialogContent>
            </Dialog>
          ) : null}
        </div>
      </div>

      {/* Indent Details */}
      <Card>
        <CardHeader>
          <CardTitle>Indent Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <h4 className="font-medium mb-2">Farmer Information</h4>
              <div className="space-y-1 text-sm">
                <div>
                  <span className="text-muted-foreground">Name:</span>{' '}
                  {indent.farmer.name}
                </div>
                <div>
                  <span className="text-muted-foreground">Code:</span>{' '}
                  {indent.farmer.code}
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Product Information</h4>
              <div className="space-y-1 text-sm">
                <div>
                  <span className="text-muted-foreground">Product:</span>{' '}
                  {indent.product.name}
                </div>
                <div>
                  <span className="text-muted-foreground">Code:</span>{' '}
                  {indent.product.itemCode}
                </div>
                <div>
                  <span className="text-muted-foreground">Unit:</span>{' '}
                  {indent.product.measuringUnit}
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Indent Information</h4>
              <div className="space-y-1 text-sm">
                <div>
                  <span className="text-muted-foreground">Date:</span>{' '}
                  {new Date(indent.indentDate).toLocaleDateString()}
                </div>
                <div>
                  <span className="text-muted-foreground">Created by:</span>{' '}
                  {indent.user.name}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Bar */}
      <Card>
        <CardHeader>
          <CardTitle>Delivery Progress</CardTitle>
          <CardDescription>
            Track the delivery progress for this indent
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-muted-foreground">
                {indent.deliveredQuantity} / {indent.quantity}{' '}
                {indent.product.measuringUnit}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(progressPercentage, 100)}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {indent.quantity}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total Quantity
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {indent.deliveredQuantity}
                </div>
                <div className="text-sm text-muted-foreground">Delivered</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {indent.remainingQuantity}
                </div>
                <div className="text-sm text-muted-foreground">Remaining</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Deliveries Table */}
      <Card>
        <CardHeader>
          <CardTitle>Deliveries</CardTitle>
          <CardDescription>All deliveries for this indent</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={deliveryColumns}
            data={deliveries}
            loading={false}
          />
        </CardContent>
      </Card>
    </div>
  )
}
