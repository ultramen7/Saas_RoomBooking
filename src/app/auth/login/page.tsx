"use client"

import { useState, useEffect } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import toast from "react-hot-toast"

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    tenantId: "",
  })

  // Resolve tenant from subdomain (tenant.domain.com); fallback to default for localhost
  useEffect(() => {
    if (typeof window === "undefined") return
    const host = window.location.hostname // e.g., tenant.example.com or tenant.localhost
    const parts = host.split(".")
    let detected = ""

    // tenant.localhost or tenant.example.com
    if (parts.length >= 2) {
      const sub = parts[0]
      if (sub && sub !== "www") {
        detected = sub
      }
    }

    // localhost / 127.x fallback
    if (!detected && (host === "localhost" || host.startsWith("127."))) {
      detected = process.env.NEXT_PUBLIC_DEFAULT_TENANT || "acme-corp"
    }

    if (detected) {
      setFormData((prev) => ({ ...prev, tenantId: detected }))
    }
  }, [])

  // If tenant does not exist, redirect to signup for that tenant
  useEffect(() => {
    let cancelled = false
    async function verifyTenant(slug: string) {
      try {
        const res = await fetch(`/api/tenant/exists?slug=${encodeURIComponent(slug)}`)
        if (!res.ok) return
        const data = await res.json()
        if (!cancelled && data && data.exists === false) {
          toast.error("Tenant not found. Redirecting to sign up.")
          router.replace(`/auth/register?tenant=${encodeURIComponent(slug)}`)
        }
      } catch (error) {
        // Silent failure; allow login attempt to surface error
      }
    }

    if (formData.tenantId) {
      verifyTenant(formData.tenantId)
    }

    return () => {
      cancelled = true
    }
  }, [formData.tenantId, router])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.tenantId) {
      toast.error("Tenant not detected. Please use your tenant subdomain.")
      return
    }
    setIsLoading(true)

    try {
      const result = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        tenantId: formData.tenantId,
        redirect: false,
      })

      if (result?.error) {
        toast.error("Invalid credentials")
      } else {
        router.push("/dashboard")
      }
    } catch (error) {
      toast.error("An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>
            Sign in to your account
            {formData.tenantId && (
              <span className="block text-sm text-gray-500 mt-1">
                Welcome, tenant: <strong>{formData.tenantId}</strong>
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Log in"}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm">
            Don't have an account?{" "}
            <Link href="/auth/register" className="text-blue-600 hover:underline">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
