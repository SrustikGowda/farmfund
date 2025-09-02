import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from './auth'

export const ROLES = {
  ADMIN: 'ADMIN',
  EXECUTIVE: 'EXECUTIVE',
  STAFF: 'STAFF',
} as const

export type Role = keyof typeof ROLES

export const ROLE_HIERARCHY: Record<Role, number> = {
  ADMIN: 3,
  EXECUTIVE: 2,
  STAFF: 1,
}

export const ROLE_PERMISSIONS = {
  ADMIN: {
    canManageUsers: true,
    canManageRoles: true,
    canViewAllCompanies: true,
    canManageCompanies: true,
    canViewReports: true,
    canManageProducts: true,
    canManagePurchases: true,
    canManageIndents: true,
    canManageDeliveries: true,
    canManageReturns: true,
    canManageDamages: true,
    canManagePayments: true,
    canManageExpenses: true,
    canManageApprovals: true,
  },
  EXECUTIVE: {
    canManageUsers: false,
    canManageRoles: false,
    canViewAllCompanies: true,
    canManageCompanies: false,
    canViewReports: true,
    canManageProducts: true,
    canManagePurchases: true,
    canManageIndents: true,
    canManageDeliveries: true,
    canManageReturns: true,
    canManageDamages: true,
    canManagePayments: true,
    canManageExpenses: true,
    canManageApprovals: true,
  },
  STAFF: {
    canManageUsers: false,
    canManageRoles: false,
    canViewAllCompanies: false,
    canManageCompanies: false,
    canViewReports: false,
    canManageProducts: false,
    canManagePurchases: false,
    canManageIndents: false,
    canManageDeliveries: true,
    canManageReturns: true,
    canManageDamages: true,
    canManagePayments: false,
    canManageExpenses: false,
    canManageApprovals: false,
  },
} as const

export type Permission = keyof typeof ROLE_PERMISSIONS.ADMIN

export function hasRole(session: any, allowedRoles: Role[]): boolean {
  if (!session?.user?.role) return false
  return allowedRoles.includes(session.user.role as Role)
}

export function hasPermission(session: any, permission: Permission): boolean {
  if (!session?.user?.role) return false
  const role = session.user.role as Role
  return ROLE_PERMISSIONS[role][permission] || false
}

export function hasHigherRole(session: any, requiredRole: Role): boolean {
  if (!session?.user?.role) return false
  const userRole = session.user.role as Role
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
}

export async function assertRole(allowedRoles: Role[]) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  if (!hasRole(session, allowedRoles)) {
    redirect('/dashboard')
  }

  return session
}

export async function assertPermission(permission: Permission) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  if (!hasPermission(session, permission)) {
    redirect('/dashboard')
  }

  return session
}

export function getNavItems(session: any) {
  const role = session?.user?.role as Role

  if (!role)
    return [{ href: '/dashboard', label: 'Dashboard', icon: 'dashboard' }]

  const baseItems = [
    { href: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  ]

  const roleItems = {
    ADMIN: [
      ...baseItems,
      {
        href: '/admin/roles',
        label: 'Roles',
        icon: 'shield',
        permission: 'canManageRoles',
      },
      {
        href: '/admin/users',
        label: 'Users',
        icon: 'users',
        permission: 'canManageUsers',
      },
      {
        href: '/companies',
        label: 'Companies',
        icon: 'building',
        permission: 'canManageCompanies',
      },
      {
        href: '/farmers',
        label: 'Farmers',
        icon: 'user-group',
        permission: 'canViewAllCompanies',
      },
      {
        href: '/products',
        label: 'Products',
        icon: 'package',
        permission: 'canManageProducts',
      },
      {
        href: '/purchases',
        label: 'Purchases',
        icon: 'shopping-cart',
        permission: 'canManagePurchases',
      },
      {
        href: '/indents',
        label: 'Indents',
        icon: 'file-text',
        permission: 'canManagePurchases',
      },
      {
        href: '/deliveries',
        label: 'Deliveries',
        icon: 'truck',
        permission: 'canManageDeliveries',
      },
      {
        href: '/returns',
        label: 'Returns',
        icon: 'rotate-ccw',
        permission: 'canManageReturns',
      },
      {
        href: '/damages',
        label: 'Damages',
        icon: 'alert-triangle',
        permission: 'canManageDamages',
      },
      {
        href: '/payments',
        label: 'Payments',
        icon: 'credit-card',
        permission: 'canManagePayments',
      },
      {
        href: '/expenses',
        label: 'Expenses',
        icon: 'dollar-sign',
        permission: 'canManageExpenses',
      },
      {
        href: '/approvals',
        label: 'Approvals',
        icon: 'check-circle',
        permission: 'canManageApprovals',
      },
      {
        href: '/reports',
        label: 'Reports',
        icon: 'bar-chart',
        permission: 'canViewReports',
      },
    ],
    EXECUTIVE: [
      ...baseItems,
      {
        href: '/companies',
        label: 'Companies',
        icon: 'building',
        permission: 'canViewAllCompanies',
      },
      {
        href: '/farmers',
        label: 'Farmers',
        icon: 'user-group',
        permission: 'canViewAllCompanies',
      },
      {
        href: '/products',
        label: 'Products',
        icon: 'package',
        permission: 'canManageProducts',
      },
      {
        href: '/purchases',
        label: 'Purchases',
        icon: 'shopping-cart',
        permission: 'canManagePurchases',
      },
      {
        href: '/indents',
        label: 'Indents',
        icon: 'file-text',
        permission: 'canManagePurchases',
      },
      {
        href: '/deliveries',
        label: 'Deliveries',
        icon: 'truck',
        permission: 'canManageDeliveries',
      },
      {
        href: '/returns',
        label: 'Returns',
        icon: 'rotate-ccw',
        permission: 'canManageReturns',
      },
      {
        href: '/damages',
        label: 'Damages',
        icon: 'alert-triangle',
        permission: 'canManageDamages',
      },
      {
        href: '/payments',
        label: 'Payments',
        icon: 'credit-card',
        permission: 'canManagePayments',
      },
      {
        href: '/expenses',
        label: 'Expenses',
        icon: 'dollar-sign',
        permission: 'canManageExpenses',
      },
      {
        href: '/approvals',
        label: 'Approvals',
        icon: 'check-circle',
        permission: 'canManageApprovals',
      },
      {
        href: '/reports',
        label: 'Reports',
        icon: 'bar-chart',
        permission: 'canViewReports',
      },
    ],
    STAFF: [
      ...baseItems,
      {
        href: '/deliveries',
        label: 'Deliveries',
        icon: 'truck',
        permission: 'canManageDeliveries',
      },
      {
        href: '/returns',
        label: 'Returns',
        icon: 'rotate-ccw',
        permission: 'canManageReturns',
      },
      {
        href: '/damages',
        label: 'Damages',
        icon: 'alert-triangle',
        permission: 'canManageDamages',
      },
    ],
  }

  return roleItems[role] || baseItems
}
