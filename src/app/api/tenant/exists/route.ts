import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const slug = searchParams.get("slug")

    if (!slug) {
      return NextResponse.json({ error: "Missing tenant slug" }, { status: 400 })
    }

    const tenant = await prisma.tenant.findUnique({ where: { slug } })

    return NextResponse.json({ exists: Boolean(tenant) })
  } catch (error) {
    console.error("Tenant existence check failed", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
