import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  // Create a test tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: "acme-corp" },
    update: {},
    create: {
      name: "ACME Corporation",
      slug: "acme-corp",
    },
  })

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10)
  await prisma.user.upsert({
    where: { email: "admin@acme.com" },
    update: {},
    create: {
      email: "admin@acme.com",
      name: "Admin User",
      password: adminPassword,
      tenantId: tenant.id,
      role: "ADMIN",
    },
  })

  // Create test user
  const userPassword = await bcrypt.hash("user123", 10)
  await prisma.user.upsert({
    where: { email: "user@acme.com" },
    update: {},
    create: {
      email: "user@acme.com",
      name: "Test User",
      password: userPassword,
      tenantId: tenant.id,
      role: "USER",
    },
  })

  // Create sample rooms
  await prisma.room.upsert({
    where: { name_tenantId: { name: "Conference Room A", tenantId: tenant.id } },
    update: {},
    create: {
      name: "Conference Room A",
      description: "Large conference room with video conferencing",
      tenantId: tenant.id,
    },
  })

  await prisma.room.upsert({
    where: { name_tenantId: { name: "Meeting Room B", tenantId: tenant.id } },
    update: {},
    create: {
      name: "Meeting Room B",
      description: "Small meeting room for 4-6 people",
      tenantId: tenant.id,
    },
  })

  // Create default settings
  await prisma.settings.upsert({
    where: { tenantId: tenant.id },
    update: {},
    create: {
      tenantId: tenant.id,
      slotDuration: 30,
      restTimeBefore: 0,
      restTimeAfter: 15,
      enabledDays: [1, 2, 3, 4, 5],
      businessHoursStart: "09:00",
      businessHoursEnd: "17:00",
      maxAdvanceBooking: 30,
      minAdvanceBooking: 1,
    },
  })

  console.log("✅ Seed data created successfully!")
  console.log("\n📋 Test Credentials:")
  console.log("\n👤 Admin:")
  console.log("  Email: admin@acme.com")
  console.log("  Password: admin123")
  console.log("  Tenant ID: acme-corp")
  console.log("\n👤 User:")
  console.log("  Email: user@acme.com")
  console.log("  Password: user123")
  console.log("  Tenant ID: acme-corp")
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
