import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser, getCurrentTenant } from "@/lib/session"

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

    if (!user.id) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 401 }
      )
    }
    const bookings = await prisma.booking.findMany({
      where: {
        tenantId,
        userId: user.id,
      },
      include: {
        room: true,
      },
      orderBy: {
        startTime: "asc",
      },
    })

    return NextResponse.json(bookings)
  } catch (error) {
    console.error("Error fetching bookings:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = await getCurrentTenant()
    const user = await getCurrentUser()

    if (!tenantId || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { roomId, startTime, endTime } = await request.json()

    // Check for overlapping bookings
    const conflicting = await prisma.booking.findFirst({
      where: {
        roomId,
        tenantId,
        OR: [
          {
            startTime: {
              lt: new Date(endTime),
            },
            endTime: {
              gt: new Date(startTime),
            },
          },
        ],
      },
    })

    if (conflicting) {
      return NextResponse.json(
        { error: "Time slot is already booked" },
        { status: 409 }
      )
    }

    const booking = await prisma.booking.create({
      data: {
        roomId,
        userId: user.id!,
        tenantId,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
      },
      include: {
        room: true,
      },
    })

    return NextResponse.json(booking, { status: 201 })
  } catch (error) {
    console.error("Error creating booking:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
