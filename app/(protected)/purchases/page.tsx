'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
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
import { PurchaseForm } from '@/components/purchases/PurchaseForm'
import { useToast } from '@/hooks/use-toast'
import { PurchaseWithDetails } from '@/lib/validations/purchases'

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<PurchaseWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const { toast } = useToast()

  // Fetch purchases
  const fetchPurchases = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/purchases')
      if (!response.ok) {
        throw new Error('Failed to fetch purchases')
      }
      const data = await response.json()
      setPurchases(data.data)
    } catch (error) {
      console.error('Error fetching purchases:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch purchases',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPurchases()
  }, [])

  const handlePurchaseCreated = () => {
    setIsFormOpen(false)
    fetchPurchases()
  }

  // Define table columns
  const columns: DataTableColumn<PurchaseWithDetails>[] = [
    {
      key: 'id',
      label: 'ID',
      render: (value) => <span className="font-mono text-sm">{value}</span>,
    },
    {
      key: 'farmer',
      label: 'Farmer',
      render: (value) => (
        <div>
          <div className="font-medium">{value.name}</div>
          <div className="text-sm text-muted-foreground">{value.code}</div>
        </div>
      ),
    },
    {
      key: 'product',
      label: 'Product',
      render: (value) => (
        <div>
          <div className="font-medium">{value.name}</div>
          <div className="text-sm text-muted-foreground">{value.itemCode}</div>
        </div>
      ),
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
      key: 'pricePerUnit',
      label: 'Price/Unit',
      render: (value) => <span>₹{value.toFixed(2)}</span>,
    },
    {
      key: 'totalAmount',
      label: 'Total Amount',
      render: (value) => (
        <span className="font-medium">₹{value.toFixed(2)}</span>
      ),
    },
    {
      key: 'purchaseDate',
      label: 'Purchase Date',
      render: (value) => <span>{new Date(value).toLocaleDateString()}</span>,
    },
    {
      key: 'executive',
      label: 'Executive',
      render: (value) => value.name,
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <Badge
          variant={
            value === 'COMPLETED'
              ? 'default'
              : value === 'PENDING'
                ? 'secondary'
                : 'destructive'
          }
        >
          {value}
        </Badge>
      ),
    },
    {
      key: 'notes',
      label: 'Notes',
      render: (value) => (
        <span className="max-w-[200px] truncate" title={value}>
          {value || '-'}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Purchases</h1>
          <p className="text-muted-foreground">
            Manage purchase transactions and track inventory levels
          </p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button>Create Purchase</Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Purchase</DialogTitle>
            </DialogHeader>
            <PurchaseForm
              onSuccess={handlePurchaseCreated}
              onCancel={() => setIsFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Purchase Transactions</CardTitle>
          <CardDescription>
            View and manage all purchase transactions. New purchases
            automatically update inventory levels.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={purchases} loading={loading} />
        </CardContent>
      </Card>

      {/* Inventory Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Impact</CardTitle>
          <CardDescription>
            Recent purchases and their impact on inventory levels
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {purchases.reduce((sum, p) => sum + p.quantity, 0)}
              </div>
              <div className="text-sm text-muted-foreground">
                Total Purchased (KG)
              </div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                ₹
                {purchases
                  .reduce((sum, p) => sum + p.totalAmount, 0)
                  .toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">Total Value</div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {purchases.length}
              </div>
              <div className="text-sm text-muted-foreground">
                Total Transactions
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
