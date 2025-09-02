# Farm Fund

Agricultural supply chain management system built with Next.js 14, TypeScript, and Prisma.

## Features

- Role-based access control (ADMIN, EXECUTIVE, STAFF)
- Company and farmer management
- Product inventory tracking
- Purchase and delivery workflows
- Returns and damage management
- Payment tracking with credit periods
- File uploads for weighment and dispatch
- Comprehensive reporting and analytics

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: NextAuth.js
- **File Storage**: MinIO (local) / AWS S3 (production)
- **Testing**: Jest, Playwright

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- PostgreSQL
- Docker (for MinIO)

### Installation

1. Clone the repository
2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Copy environment variables:

   ```bash
   cp env.example .env.local
   ```

4. Set up your environment variables in `.env.local`

5. Start the development server:

   ```bash
   pnpm dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm format` - Format code with Prettier
- `pnpm test` - Run tests
- `pnpm playwright:test` - Run E2E tests

## Project Structure

```
/app
  /(auth)          # Authentication pages
  /(protected)     # Protected routes
  /(components)    # Shared components
/lib               # Utilities and helpers
/prisma            # Database schema and migrations
/tests             # Test files
```

## Development

This project follows a phased development approach. See `plan.md` for detailed implementation phases.

## License

Private - All rights reserved
