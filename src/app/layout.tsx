import type { Metadata } from "next"
import "./globals.css"
import Providers from "@/app/providers"

export const metadata: Metadata = {
  title: "Room Booking SaaS",
  description: "A SaaS room booking application",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
