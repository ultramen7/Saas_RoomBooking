import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const { email, password, tenantId, name } = await request.json()

    if (!email || !password || !tenantId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 409 }
      )
    }

    // Ensure tenant exists (create if missing)
    const tenant = await prisma.tenant.upsert({
      where: { slug: tenantId },
      update: {},
      create: {
        name: tenantId,
        slug: tenantId,
      },
    })

    // Ensure tenant has default settings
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

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user under tenant
    const user = await prisma.user.create({
      data: {
        email,
        name: name || email.split("@")[0],
        password: hashedPassword,
        tenantId: tenant.id,
        role: "USER",
      },
    })

    return NextResponse.json(
      {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
