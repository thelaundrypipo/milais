"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { TrendingUp, Download, DollarSign, Package, Egg } from "lucide-react"

interface AnalyticsData {
  dailySales: Array<{ day: number; quantity: number; revenue: number; avgPrice: number }>
  breedPerformance: Array<{ breed: string; totalSold: number; revenue: number; avgDaysToSell: number }>
  hatchingTrends: Array<{ week: string; hatchRate: number; totalEggs: number; totalHatched: number }>
  monthlyTrends: Array<{ month: string; sales: number; revenue: number; hatchRate: number }>
  stockAlerts: Array<{ breed: string; currentStock: number; status: "low" | "critical" | "good" }>
}

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#00ff00", "#ff00ff", "#00ffff"]

export function StockAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [timeRange, setTimeRange] = useState("30") // days
  const [selectedBreed, setSelectedBreed] = useState("all")

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange, selectedBreed])

  const fetchAnalytics = async () => {
    try {
      const params = new URLSearchParams({
        timeRange,
        breed: selectedBreed,
      })
      const response = await fetch(`/api/stock/analytics?${params}`)
      if (response.ok) {
        const data = await response.json()
        setAnalytics(data)
      }
    } catch (error) {
      console.error("Error fetching analytics:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const exportReport = async () => {
    try {
      const params = new URLSearchParams({
        timeRange,
        breed: selectedBreed,
      })
      const response = await fetch(`/api/stock/analytics/export?${params}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `milais-poultry-stock-report-${new Date().toISOString().split("T")[0]}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error("Error exporting report:", error)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Stock Analytics & Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-muted-foreground">Loading analytics...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!analytics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Stock Analytics & Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <BarChart className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No analytics data available</p>
            <p className="text-sm">Add some stock and purchase data to see analytics</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalRevenue = analytics.dailySales.reduce((sum, day) => sum + day.revenue, 0)
  const totalQuantity = analytics.dailySales.reduce((sum, day) => sum + day.quantity, 0)
  const avgHatchRate =
    analytics.hatchingTrends.reduce((sum, week) => sum + week.hatchRate, 0) / analytics.hatchingTrends.length || 0

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BarChart className="h-5 w-5" />
              Stock Analytics & Reports
            </CardTitle>
            <div className="flex items-center gap-2">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                  <SelectItem value="365">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={exportReport} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">${totalRevenue.toFixed(2)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Chicks Sold</p>
                <p className="text-2xl font-bold">{totalQuantity}</p>
              </div>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Hatch Rate</p>
                <p className="text-2xl font-bold">{avgHatchRate.toFixed(1)}%</p>
              </div>
              <Egg className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Price</p>
                <p className="text-2xl font-bold">
                  ${totalQuantity > 0 ? (totalRevenue / totalQuantity).toFixed(2) : "0.00"}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock Alerts */}
      {analytics.stockAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Stock Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analytics.stockAlerts.map((alert, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{alert.breed}</p>
                    <p className="text-sm text-muted-foreground">{alert.currentStock} in stock</p>
                  </div>
                  <Badge
                    variant={
                      alert.status === "critical" ? "destructive" : alert.status === "low" ? "secondary" : "default"
                    }
                  >
                    {alert.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analytics Tabs */}
      <Tabs defaultValue="daily" className="space-y-4">
        <TabsList>
          <TabsTrigger value="daily">Daily Performance</TabsTrigger>
          <TabsTrigger value="breeds">Breed Analysis</TabsTrigger>
          <TabsTrigger value="hatching">Hatching Trends</TabsTrigger>
          <TabsTrigger value="monthly">Monthly Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="daily">
          <Card>
            <CardHeader>
              <CardTitle>Daily Sales Performance (Day 1-7)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.dailySales}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" tickFormatter={(value) => `Day ${value}`} />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip
                    formatter={(value, name) => [
                      name === "quantity" ? `${value} chicks` : `$${Number(value).toFixed(2)}`,
                      name === "quantity" ? "Quantity" : name === "revenue" ? "Revenue" : "Avg Price",
                    ]}
                    labelFormatter={(value) => `Day ${value}`}
                  />
                  <Bar yAxisId="left" dataKey="quantity" fill="#8884d8" name="quantity" />
                  <Bar yAxisId="right" dataKey="revenue" fill="#82ca9d" name="revenue" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="breeds">
          <Card>
            <CardHeader>
              <CardTitle>Breed Performance Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.breedPerformance.map((breed, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <h3 className="font-medium">{breed.breed}</h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>{breed.totalSold} sold</span>
                        <span>${breed.revenue.toFixed(2)} revenue</span>
                        <span>{breed.avgDaysToSell.toFixed(1)} avg days to sell</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${(breed.revenue / breed.totalSold).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">avg price</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hatching">
          <Card>
            <CardHeader>
              <CardTitle>Hatching Success Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.hatchingTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="hatchRate" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Line yAxisId="left" type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} />
                  <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#82ca9d" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
