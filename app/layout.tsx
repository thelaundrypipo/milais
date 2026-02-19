import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { UserSessionChecker } from "@/components/user-session-checker"
import { Toaster } from "@/components/ui/toaster"
import { CartProvider } from "@/contexts/cart-context"
import { CartSheet } from "@/components/cart-sheet"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Milais Poultry Pure Breeds - Raising Quality from Day One",
  description:
    "Premium quality day-old chicks and poultry breeds. Specializing in pure breeds with excellent genetics for optimal growth and production.",
  keywords: "poultry, chicks, day-old chicks, pure breeds, chickens, farming, Zimbabwe, Westgate",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <CartProvider>
          <UserSessionChecker />
          {children}
          <CartSheet />
          <Toaster />
        </CartProvider>
      </body>
    </html>
  )
}
