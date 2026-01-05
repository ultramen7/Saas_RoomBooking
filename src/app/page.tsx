import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function Home() {
  const session = await getServerSession(authOptions)

  if (session) {
    redirect("/dashboard")
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center">
      <div className="text-center text-white">
        <h1 className="text-5xl font-bold mb-4">Room Booking SaaS</h1>
        <p className="text-xl mb-8 opacity-90">
          Manage your room bookings efficiently
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/auth/login">
            <Button className="bg-white text-blue-600 hover:bg-gray-100">
              Login
            </Button>
          </Link>
          <Link href="/auth/register">
            <Button
              variant="outline"
              className="border-white text-white hover:bg-blue-700"
            >
              Sign Up
            </Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
