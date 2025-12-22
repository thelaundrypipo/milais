import type React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Home,
  LayoutDashboard,
  Package,
  Images,
  ImageIcon,
  Search,
  BarChart3,
  FileText,
  Users,
  Upload,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Suspense } from "react"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gray-50/30">
      <Suspense fallback={<div>Loading...</div>}>
        <header className="bg-white border-b border-gray-200/60 sticky top-0 z-50">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <h1 className="text-xl font-semibold text-gray-900">Milais Poultry</h1>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search..."
                    className="pl-10 w-80 bg-gray-50/50 border-gray-200/60 focus:bg-white"
                  />
                </div>
              </div>
              <Button asChild variant="outline" size="sm" className="border-gray-200/60 bg-transparent">
                <Link href="/" className="flex items-center space-x-2">
                  <Home className="h-4 w-4" />
                  <span>Back to Website</span>
                </Link>
              </Button>
            </div>
          </div>
        </header>
      </Suspense>

      <div className="flex">
        <aside className="w-64 bg-white border-r border-gray-200/60 min-h-[calc(100vh-73px)]">
          <nav className="p-4 space-y-2">
            <Link
              href="/dashboard"
              className="flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Overview</span>
            </Link>
            <Link
              href="/dashboard/catalogue"
              className="flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <Package className="h-5 w-5" />
              <span>Catalogue</span>
            </Link>
            <Link
              href="/dashboard/catalogue-manager"
              className="flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <Upload className="h-5 w-5" />
              <span>Catalogue Manager</span>
            </Link>
            <Link
              href="/dashboard/stock"
              className="flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <BarChart3 className="h-5 w-5" />
              <span>Stock Management</span>
            </Link>
            <Link
              href="/dashboard/invoices"
              className="flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <FileText className="h-5 w-5" />
              <span>Invoices</span>
            </Link>
            <Link
              href="/dashboard/customers"
              className="flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <Users className="h-5 w-5" />
              <span>Customers</span>
            </Link>
            <Link
              href="/dashboard/gallery"
              className="flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <Images className="h-5 w-5" />
              <span>Gallery</span>
            </Link>
            <Link
              href="/dashboard/banner"
              className="flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <ImageIcon className="h-5 w-5" />
              <span>Banner</span>
            </Link>
          </nav>
        </aside>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
