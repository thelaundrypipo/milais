"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart3, Package, Egg, ShoppingCart, Plus, Eye } from "lucide-react"
import { BreedStockTable } from "@/components/breed-stock-table"
import { EggHatchingTracker } from "@/components/egg-hatching-tracker"
import { DailyChickPricing } from "@/components/daily-chick-pricing"
import { OrderManagement } from "@/components/order-management"
import { StockAnalytics } from "@/components/stock-analytics"

export default function StockManagementPage() {
  const [activeTab, setActiveTab] = useState("overview")
  const [stockData, setStockData] = useState({
    totalBreeds: 0,
    totalStock: 0,
    weeklyHatches: 0,
    pendingOrders: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchRealData()
  }, [])

  const fetchRealData = async () => {
    try {
      // Fetch real data from APIs
      const [breedsRes, stockRes, hatchingRes, ordersRes] = await Promise.all([
        fetch("/api/chick-breeds").catch(() => ({ ok: false })),
        fetch("/api/stock/breed-stock").catch(() => ({ ok: false })),
        fetch("/api/stock/egg-hatching").catch(() => ({ ok: false })),
        fetch("/api/orders").catch(() => ({ ok: false })),
      ])

      let totalBreeds = 0
      let totalStock = 0
      let weeklyHatches = 0
      let pendingOrders = 0

      if (breedsRes.ok) {
        const breedsData = await breedsRes.json()
        totalBreeds = breedsData.breeds?.length || 0
      }

      if (stockRes.ok) {
        const stockData = await stockRes.json()
        totalStock = stockData.reduce((sum: number, item: any) => sum + (item.full_grown_available || 0), 0) || 0
      }

      if (hatchingRes.ok) {
        const hatchingData = await hatchingRes.json()
        // Get current week's hatches
        const currentWeek = new Date()
        const weekStart = new Date(currentWeek.setDate(currentWeek.getDate() - currentWeek.getDay()))
        weeklyHatches =
          hatchingData
            ?.filter((record: any) => {
              const recordDate = new Date(record.week_start_date)
              return recordDate >= weekStart
            })
            .reduce((sum: number, record: any) => sum + (record.eggs_hatched || 0), 0) || 0
      }

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json()
        const orders = Array.isArray(ordersData) ? ordersData : ordersData.orders || []
        pendingOrders = orders.filter((order: any) => order.status === "pending").length || 0
      }

      setStockData({
        totalBreeds,
        totalStock,
        weeklyHatches,
        pendingOrders,
      })
    } catch (error) {
      console.error("Error fetching real data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Stock Management</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage your breed inventory, track hatching, and monitor daily pricing
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" onClick={() => setActiveTab("analytics")}>
            <Eye className="h-4 w-4 mr-2" />
            View Reports
          </Button>
          <Button size="sm" onClick={() => setActiveTab("breed-stock")}>
            <Plus className="h-4 w-4 mr-2" />
            Add Stock Entry
          </Button>
        </div>
      </div>

      {/* Overview Cards - Now using real data */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-gray-200/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Breeds</CardTitle>
            <Package className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{isLoading ? "..." : stockData.totalBreeds}</div>
            <p className="text-xs text-gray-500 mt-1">Active breed types</p>
          </CardContent>
        </Card>

        <Card className="border-gray-200/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Full-Grown Stock</CardTitle>
            <BarChart3 className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{isLoading ? "..." : stockData.totalStock}</div>
            <p className="text-xs text-gray-500 mt-1">Available this month</p>
          </CardContent>
        </Card>

        <Card className="border-gray-200/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Weekly Hatches</CardTitle>
            <Egg className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{isLoading ? "..." : stockData.weeklyHatches}</div>
            <p className="text-xs text-gray-500 mt-1">This week</p>
          </CardContent>
        </Card>

        <Card className="border-gray-200/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Pending Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{isLoading ? "..." : stockData.pendingOrders}</div>
            <p className="text-xs text-orange-600 mt-1">Requires attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6 bg-gray-100/50">
          <TabsTrigger value="overview" className="text-sm">
            Overview
          </TabsTrigger>
          <TabsTrigger value="breed-stock" className="text-sm">
            Breed Stock
          </TabsTrigger>
          <TabsTrigger value="hatching" className="text-sm">
            Egg Hatching
          </TabsTrigger>
          <TabsTrigger value="pricing" className="text-sm">
            Daily Pricing
          </TabsTrigger>
          <TabsTrigger value="orders" className="text-sm">
            Orders
          </TabsTrigger>
          <TabsTrigger value="analytics" className="text-sm">
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card className="border-gray-200/60">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">Getting Started</CardTitle>
              <CardDescription>Start by adding real data to your stock management system</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  className="h-20 flex-col bg-transparent"
                  onClick={() => setActiveTab("breed-stock")}
                >
                  <Package className="h-6 w-6 mb-2" />
                  <span>Add Breed Stock</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex-col bg-transparent"
                  onClick={() => setActiveTab("hatching")}
                >
                  <Egg className="h-6 w-6 mb-2" />
                  <span>Record Hatching</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex-col bg-transparent"
                  onClick={() => setActiveTab("orders")}
                >
                  <ShoppingCart className="h-6 w-6 mb-2" />
                  <span>Manage Orders</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex-col bg-transparent"
                  onClick={() => setActiveTab("pricing")}
                >
                  <BarChart3 className="h-6 w-6 mb-2" />
                  <span>Set Pricing</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="breed-stock">
          <BreedStockTable />
        </TabsContent>

        <TabsContent value="hatching">
          <EggHatchingTracker />
        </TabsContent>

        <TabsContent value="pricing">
          <DailyChickPricing />
        </TabsContent>

        <TabsContent value="orders">
          <OrderManagement />
        </TabsContent>

        <TabsContent value="analytics">
          <StockAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  )
}
