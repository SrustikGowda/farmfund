import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'
import { ROLES } from '@/lib/rbac'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const pathname = req.nextUrl.pathname

    // If no token, redirect to login
    if (!token) {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    const userRole = token.role as keyof typeof ROLES

    // Admin routes - only ADMIN can access
    if (pathname.startsWith('/admin')) {
      if (userRole !== 'ADMIN') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
    }

    // Executive routes - ADMIN and EXECUTIVE can access
    if (
      pathname.startsWith('/companies') ||
      pathname.startsWith('/farmers') ||
      pathname.startsWith('/products') ||
      pathname.startsWith('/purchases') ||
      pathname.startsWith('/indents') ||
      pathname.startsWith('/payments') ||
      pathname.startsWith('/expenses') ||
      pathname.startsWith('/approvals') ||
      pathname.startsWith('/reports')
    ) {
      if (userRole !== 'ADMIN' && userRole !== 'EXECUTIVE') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
    }

    // Staff routes - all authenticated users can access
    if (
      pathname.startsWith('/deliveries') ||
      pathname.startsWith('/returns') ||
      pathname.startsWith('/damages')
    ) {
      // All authenticated users can access
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/companies/:path*',
    '/farmers/:path*',
    '/products/:path*',
    '/purchases/:path*',
    '/indents/:path*',
    '/deliveries/:path*',
    '/returns/:path*',
    '/damages/:path*',
    '/payments/:path*',
    '/expenses/:path*',
    '/approvals/:path*',
    '/reports/:path*',
  ],
}
