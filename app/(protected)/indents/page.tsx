'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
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
import { IndentForm } from '@/components/indents/IndentForm'
import { useToast } from '@/hooks/use-toast'
import { IndentWithDetails } from '@/lib/validations/indents'

export default function IndentsPage() {
  const router = useRouter()
  const [indents, setIndents] = useState<IndentWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const { toast } = useToast()

  // Fetch indents
  const fetchIndents = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/indents')
      if (!response.ok) {
        throw new Error('Failed to fetch indents')
      }
      const data = await response.json()
      setIndents(data.data)
    } catch (error) {
      console.error('Error fetching indents:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch indents',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIndents()
  }, [])

  const handleIndentCreated = () => {
    setIsFormOpen(false)
    fetchIndents()
  }

  // Define table columns
  const columns: DataTableColumn<IndentWithDetails>[] = [
    {
      key: 'id',
      label: 'ID',
      render: (value) => (
        <Button
          variant="link"
          className="p-0 h-auto font-mono text-sm"
          onClick={() => router.push(`/indents/${value}`)}
        >
          #{value}
        </Button>
      ),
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
      key: 'deliveredQuantity',
      label: 'Delivered',
      render: (value, row) => (
        <span>
          {value} {row.product.measuringUnit}
        </span>
      ),
    },
    {
      key: 'remainingQuantity',
      label: 'Remaining',
      render: (value, row) => (
        <span>
          {value} {row.product.measuringUnit}
        </span>
      ),
    },
    {
      key: 'indentDate',
      label: 'Indent Date',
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
              : value === 'APPROVED'
                ? 'secondary'
                : value === 'IN_PROGRESS'
                  ? 'outline'
                  : 'destructive'
          }
        >
          {value}
        </Badge>
      ),
    },
    {
      key: 'deliveryCount',
      label: 'Deliveries',
      render: (value) => (
        <span className="text-sm text-muted-foreground">
          {value} deliveries
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Indents</h1>
          <p className="text-muted-foreground">
            Manage delivery indents and track progress
          </p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button>Create Indent</Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Indent</DialogTitle>
            </DialogHeader>
            <IndentForm
              onSuccess={handleIndentCreated}
              onCancel={() => setIsFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Indent Transactions</CardTitle>
          <CardDescription>
            View and manage all indent transactions with delivery progress
            tracking.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={indents} loading={loading} />
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <Card>
        <CardHeader>
          <CardTitle>Indent Summary</CardTitle>
          <CardDescription>
            Overview of indent status and delivery progress
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {indents.length}
              </div>
              <div className="text-sm text-muted-foreground">Total Indents</div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {indents.filter((i) => i.status === 'COMPLETED').length}
              </div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {indents.filter((i) => i.status === 'IN_PROGRESS').length}
              </div>
              <div className="text-sm text-muted-foreground">In Progress</div>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {indents.reduce((sum, i) => sum + i.deliveryCount, 0)}
              </div>
              <div className="text-sm text-muted-foreground">
                Total Deliveries
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
