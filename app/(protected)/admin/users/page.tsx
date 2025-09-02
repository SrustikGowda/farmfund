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
import { Button } from '@/app/(components)/ui/Button'

// Force dynamic rendering for protected pages
export const dynamic = 'force-dynamic'

const users = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@farmfund.com',
    role: 'ADMIN',
    company: 'Farm Fund Inc.',
    status: 'active',
    lastLogin: '2024-01-15 10:30 AM',
    createdAt: '2024-01-01',
  },
  {
    id: '2',
    name: 'John Executive',
    email: 'john@farmfund.com',
    role: 'EXECUTIVE',
    company: 'Farm Fund Inc.',
    status: 'active',
    lastLogin: '2024-01-14 02:15 PM',
    createdAt: '2024-01-05',
  },
  {
    id: '3',
    name: 'Sarah Staff',
    email: 'sarah@farmfund.com',
    role: 'STAFF',
    company: 'Farm Fund Inc.',
    status: 'inactive',
    lastLogin: '2024-01-10 09:45 AM',
    createdAt: '2024-01-10',
  },
]

export default async function UsersPage() {
  await assertRole(['ADMIN'])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users Management</h1>
          <p className="text-gray-600">Manage system users and their roles</p>
        </div>
        <Button>Add New User</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Users</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-600">
                          {user.name.charAt(0)}
                        </span>
                      </div>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">{user.email}</span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        user.role === 'ADMIN'
                          ? 'default'
                          : user.role === 'EXECUTIVE'
                            ? 'secondary'
                            : 'outline'
                      }
                    >
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">
                      {user.company}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        user.status === 'active' ? 'default' : 'secondary'
                      }
                    >
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-500">
                      {user.lastLogin}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-500">
                      {user.createdAt}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <button className="text-sm text-blue-600 hover:text-blue-800">
                        Edit
                      </button>
                      <button className="text-sm text-orange-600 hover:text-orange-800">
                        Reset Password
                      </button>
                      {user.id !== '1' && (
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
                Advanced user management features including bulk operations,
                user activity logs, and advanced filtering will be available in
                the next release.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
