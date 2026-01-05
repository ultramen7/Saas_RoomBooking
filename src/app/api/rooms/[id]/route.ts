import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentTenant } from "@/lib/session"

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantId = await getCurrentTenant()
    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const room = await prisma.room.findUnique({
      where: { id: params.id },
      include: {
        availabilities: true,
      },
    })

    if (!room || room.tenantId !== tenantId) {
      return NextResponse.json(
        { error: "Room not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(room)
  } catch (error) {
    console.error("Error fetching room:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantId = await getCurrentTenant()
    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { name, description, availabilities } = await request.json()

    await prisma.room.update({
      where: { id: params.id },
      data: {
        name,
        description,
      },
    })

    if (availabilities && Array.isArray(availabilities)) {
      // Clear existing availabilities
      await prisma.roomAvailability.deleteMany({
        where: { roomId: params.id },
      })

      // Create new availabilities
      await prisma.roomAvailability.createMany({
        data: availabilities.map((av: any) => ({
          roomId: params.id,
          ...av,
        })),
      })
    }

      const updated = await prisma.room.findUnique({
      where: { id: params.id },
      include: {
        availabilities: true,
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error("Error updating room:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantId = await getCurrentTenant()
    if (!tenantId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    await prisma.room.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting room:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
