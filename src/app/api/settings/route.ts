import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentTenant, getCurrentUser } from "@/lib/session"

export async function GET(_request: NextRequest) {
  try {
    const tenantId = await getCurrentTenant()
    const user = await getCurrentUser()
    if (!tenantId || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const settings = await prisma.settings.findUnique({
      where: { tenantId },
    })

    if (!settings) {
      return NextResponse.json(
        { error: "Settings not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(settings)
  } catch (error) {
    console.error("Error fetching settings:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const tenantId = await getCurrentTenant()
    const user = await getCurrentUser()
    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      slotDuration,
      restTimeBefore,
      restTimeAfter,
      enabledDays,
      businessHoursStart,
      businessHoursEnd,
      maxAdvanceBooking,
      minAdvanceBooking,
    } = body

    const settings = await prisma.settings.upsert({
      where: { tenantId },
      update: {
        slotDuration,
        restTimeBefore,
        restTimeAfter,
        enabledDays,
        businessHoursStart,
        businessHoursEnd,
        maxAdvanceBooking,
        minAdvanceBooking,
      },
      create: {
        tenantId,
        slotDuration,
        restTimeBefore,
        restTimeAfter,
        enabledDays,
        businessHoursStart,
        businessHoursEnd,
        maxAdvanceBooking,
        minAdvanceBooking,
      },
    })

    return NextResponse.json(settings)
  } catch (error) {
    console.error("Error updating settings:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
