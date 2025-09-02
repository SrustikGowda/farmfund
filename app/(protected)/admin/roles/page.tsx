import { assertRole } from '@/lib/rbac'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/app/(components)/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/(components)/ui/table'
import { Badge } from '@/app/(components)/ui/Badge'

// Force dynamic rendering for protected pages
export const dynamic = 'force-dynamic'

const roles = [
  {
    id: '1',
    name: 'ADMIN',
    description: 'Full system access with user and role management',
    permissions: ['All permissions'],
    userCount: 1,
    createdAt: '2024-01-01',
  },
  {
    id: '2',
    name: 'EXECUTIVE',
    description: 'Business operations management with reporting access',
    permissions: [
      'Companies',
      'Products',
      'Purchases',
      'Deliveries',
      'Returns',
      'Damages',
      'Payments',
      'Expenses',
      'Approvals',
      'Reports',
    ],
    userCount: 0,
    createdAt: '2024-01-01',
  },
  {
    id: '3',
    name: 'STAFF',
    description: 'Basic operational tasks and delivery management',
    permissions: ['Deliveries', 'Returns', 'Damages'],
    userCount: 0,
    createdAt: '2024-01-01',
  },
]

export default async function RolesPage() {
  await assertRole(['ADMIN'])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Roles Management</h1>
        <p className="text-gray-600">Manage user roles and permissions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Roles</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead>Users</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.map((role) => (
                <TableRow key={role.id}>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Badge
                        variant={
                          role.name === 'ADMIN'
                            ? 'default'
                            : role.name === 'EXECUTIVE'
                              ? 'secondary'
                              : 'outline'
                        }
                      >
                        {role.name}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p className="text-sm text-gray-600 truncate">
                      {role.description}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {role.permissions.map((permission, index) => (
                        <Badge
                          key={index}
                          variant="outline"
                          className="text-xs"
                        >
                          {permission}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium">
                      {role.userCount}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-500">
                      {role.createdAt}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <button className="text-sm text-blue-600 hover:text-blue-800">
                        Edit
                      </button>
                      {role.name !== 'ADMIN' && (
                        <button className="text-sm text-red-600 hover:text-red-800">
                          Delete
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-blue-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Coming Soon</h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                Advanced role management features including custom roles,
                granular permissions, and role assignment workflows will be
                available in the next release.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
