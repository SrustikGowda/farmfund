import { PrismaClient, UserRole } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create default company
  const company = await prisma.company.upsert({
    where: { id: 'default-company' },
    update: {},
    create: {
      id: 'default-company',
      name: 'Farm Fund Default Company',
      address: '123 Farm Street, Agriculture City',
      phone: '+91-9876543210',
      email: 'admin@farmfund.com',
      gstNumber: 'GST123456789',
      panNumber: 'ABCDE1234F',
    },
  })

  console.log('✅ Company created:', company.name)

  // Create admin user with bcrypt hashed password
  const hashedPassword = await bcrypt.hash('admin123', 12)

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@farmfund.com' },
    update: {},
    create: {
      email: 'admin@farmfund.com',
      password: hashedPassword,
      name: 'System Administrator',
      role: UserRole.ADMIN,
      companyId: company.id,
    },
  })

  console.log('✅ Admin user created:', adminUser.email)

  // Create executive user
  const executiveUser = await prisma.user.upsert({
    where: { email: 'executive@farmfund.com' },
    update: {},
    create: {
      email: 'executive@farmfund.com',
      password: hashedPassword, // Same password for demo
      name: 'Executive Manager',
      role: UserRole.EXECUTIVE,
      companyId: company.id,
    },
  })

  console.log('✅ Executive user created:', executiveUser.email)

  // Create staff user
  const staffUser = await prisma.user.upsert({
    where: { email: 'staff@farmfund.com' },
    update: {},
    create: {
      email: 'staff@farmfund.com',
      password: hashedPassword, // Same password for demo
      name: 'Staff Member',
      role: UserRole.STAFF,
      companyId: company.id,
    },
  })

  console.log('✅ Staff user created:', staffUser.email)

  // Create sample farmer
  const farmer = await prisma.farmer.upsert({
    where: { id: 'sample-farmer' },
    update: {},
    create: {
      id: 'sample-farmer',
      name: 'John Doe',
      phone: '+91-9876543211',
      address: 'Farm Address, Village',
      bankDetails: 'Bank: SBI, A/C: 1234567890',
      companyId: company.id,
    },
  })

  console.log('✅ Sample farmer created:', farmer.name)

  // Create sample product
  const product = await prisma.product.upsert({
    where: { id: 'sample-product' },
    update: {},
    create: {
      id: 'sample-product',
      name: 'Wheat',
      description: 'High quality wheat grain',
      unit: 'kg',
      price: 25.5,
      companyId: company.id,
    },
  })

  console.log('✅ Sample product created:', product.name)

  console.log('🎉 Database seeding completed successfully!')
  console.log('\n🔑 Default Login Credentials:')
  console.log('Admin: admin@farmfund.com / admin123')
  console.log('Executive: executive@farmfund.com / admin123')
  console.log('Staff: staff@farmfund.com / admin123')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
