import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
// import { PrismaAdapter } from '@auth/prisma-adapter'
// import bcrypt from 'bcryptjs'
// import { db } from './db'

// Extend the built-in session types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: string
      companyId: string
      company: any
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role?: string
    companyId?: string
    company?: any
  }
}

export const authOptions: NextAuthOptions = {
  // adapter: PrismaAdapter(db), // Temporarily disabled for development
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        // Temporary development login - replace with database lookup
        if (
          credentials.email === 'admin@farmfund.com' &&
          credentials.password === 'admin123'
        ) {
          return {
            id: '1',
            email: 'admin@farmfund.com',
            name: 'Admin User',
            role: 'ADMIN',
            companyId: '1',
            company: { name: 'Farm Fund Inc.' },
          }
        }

        return null
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  cookies: {
    sessionToken: {
      name: `farm-fund-session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 30 * 24 * 60 * 60, // 30 days
      },
    },
    callbackUrl: {
      name: `farm-fund-callback-url`,
      options: {
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    csrfToken: {
      name: `farm-fund-csrf-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        console.log('JWT callback - user:', user)
        token.role = (user as any).role
        token.companyId = (user as any).companyId
        token.company = (user as any).company
      }
      console.log('JWT callback - token:', token)
      return token
    },
    async session({ session, token }) {
      console.log('Session callback - token:', token)
      if (token) {
        session.user.id = token.sub!
        session.user.role = token.role as string
        session.user.companyId = token.companyId as string
        session.user.company = token.company as any
      }
      console.log('Session callback - session:', session)
      return session
    },
    async redirect({ url, baseUrl }) {
      // Allows relative callback URLs
      if (url.startsWith('/')) return `${baseUrl}${url}`
      // Allows callback URLs on the same origin
      else if (new URL(url).origin === baseUrl) return url
      return baseUrl
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET || 'development-secret-key',
}

export type AuthUser = {
  id: string
  email: string
  name: string
  role: string
  companyId: string
  company: any
}
