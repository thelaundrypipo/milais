import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const timeRange = Number.parseInt(searchParams.get("timeRange") || "30")
    const breed = searchParams.get("breed") || "all"

    const supabase = createAdminClient()
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - timeRange)

    const { data: ordersData } = await supabase
      .from("orders")
      .select(`
        quantity,
        total_amount,
        unit_price,
        chick_age_days,
        order_date,
        status,
        chick_breeds (name)
      `)
      .gte("order_date", cutoffDate.toISOString().split("T")[0])
      .in("status", ["completed", "paid"])

    const { data: invoicesData } = await supabase
      .from("invoices")
      .select(`
        total_amount,
        status,
        invoice_date,
        invoice_items (
          quantity,
          unit_price,
          description
        )
      `)
      .gte("invoice_date", cutoffDate.toISOString().split("T")[0])
      .in("status", ["paid", "sent"])

    // Daily sales performance (Day 1-7)
    const { data: purchaseData } = await supabase
      .from("chick_purchases")
      .select("chick_age_days, quantity_purchased, total_amount, unit_price")
      .gte("purchase_date", cutoffDate.toISOString().split("T")[0])

    const dailySales = Array.from({ length: 7 }, (_, i) => {
      const day = i + 1
      const dayPurchases = purchaseData?.filter((p) => p.chick_age_days === day) || []
      const dayOrders = ordersData?.filter((o) => o.chick_age_days === day) || []

      const purchaseQuantity = dayPurchases.reduce((sum, p) => sum + (p.quantity_purchased || 0), 0)
      const orderQuantity = dayOrders.reduce((sum, o) => sum + (o.quantity || 0), 0)
      const quantity = purchaseQuantity + orderQuantity

      const purchaseRevenue = dayPurchases.reduce((sum, p) => sum + (p.total_amount || 0), 0)
      const orderRevenue = dayOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0)
      const revenue = purchaseRevenue + orderRevenue

      const avgPrice = quantity > 0 ? revenue / quantity : 0

      return { day, quantity, revenue, avgPrice }
    })

    // Breed performance
    const { data: breedData } = await supabase
      .from("chick_purchases")
      .select(`
        quantity_purchased,
        total_amount,
        chick_age_days,
        chick_breeds (name)
      `)
      .gte("purchase_date", cutoffDate.toISOString().split("T")[0])

    const breedMap = new Map()

    breedData?.forEach((purchase) => {
      const breedName = purchase.chick_breeds?.name || "Unknown"
      if (!breedMap.has(breedName)) {
        breedMap.set(breedName, {
          breed: breedName,
          totalSold: 0,
          revenue: 0,
          totalDays: 0,
          count: 0,
        })
      }
      const breed = breedMap.get(breedName)
      breed.totalSold += purchase.quantity_purchased || 0
      breed.revenue += purchase.total_amount || 0
      breed.totalDays += purchase.chick_age_days || 0
      breed.count += 1
    })

    ordersData?.forEach((order) => {
      const breedName = order.chick_breeds?.name || "Unknown"
      if (!breedMap.has(breedName)) {
        breedMap.set(breedName, {
          breed: breedName,
          totalSold: 0,
          revenue: 0,
          totalDays: 0,
          count: 0,
        })
      }
      const breed = breedMap.get(breedName)
      breed.totalSold += order.quantity || 0
      breed.revenue += order.total_amount || 0
      breed.totalDays += order.chick_age_days || 0
      breed.count += 1
    })

    const breedPerformance = Array.from(breedMap.values()).map((breed) => ({
      ...breed,
      avgDaysToSell: breed.count > 0 ? breed.totalDays / breed.count : 0,
    }))

    // Hatching trends
    const { data: hatchingData } = await supabase
      .from("egg_hatching_records")
      .select("week_start_date, eggs_hatched, hatch_rate")
      .gte("week_start_date", cutoffDate.toISOString().split("T")[0])
      .order("week_start_date", { ascending: true })

    const hatchingTrends =
      hatchingData?.map((record) => ({
        week: new Date(record.week_start_date).toLocaleDateString(),
        hatchRate: record.hatch_rate || 0,
        totalEggs: 0, // This would need to be calculated from eggs_set if that field exists
        totalHatched: record.eggs_hatched || 0,
      })) || []

    const monthlyMap = new Map()

    // Add purchase data to monthly trends
    purchaseData?.forEach((purchase) => {
      const date = new Date(purchase.purchase_date || new Date())
      const monthKey = date.toLocaleDateString("en-US", { month: "short" })
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { month: monthKey, sales: 0, revenue: 0, hatchRate: 0 })
      }
      const month = monthlyMap.get(monthKey)
      month.sales += purchase.quantity_purchased || 0
      month.revenue += purchase.total_amount || 0
    })

    // Add orders data to monthly trends
    ordersData?.forEach((order) => {
      const date = new Date(order.order_date || new Date())
      const monthKey = date.toLocaleDateString("en-US", { month: "short" })
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { month: monthKey, sales: 0, revenue: 0, hatchRate: 0 })
      }
      const month = monthlyMap.get(monthKey)
      month.sales += order.quantity || 0
      month.revenue += order.total_amount || 0
    })

    // Add invoice data to monthly trends
    invoicesData?.forEach((invoice) => {
      const date = new Date(invoice.invoice_date || new Date())
      const monthKey = date.toLocaleDateString("en-US", { month: "short" })
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { month: monthKey, sales: 0, revenue: 0, hatchRate: 0 })
      }
      const month = monthlyMap.get(monthKey)
      month.revenue += invoice.total_amount || 0
      // Add quantity from invoice items if available
      const invoiceQuantity = invoice.invoice_items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0
      month.sales += invoiceQuantity
    })

    const monthlyTrends = Array.from(monthlyMap.values())

    // Stock alerts
    const { data: stockData } = await supabase.from("breed_stock").select(`
        full_grown_available,
        chick_breeds (name)
      `)

    const stockAlerts =
      stockData
        ?.map((stock) => ({
          breed: stock.chick_breeds?.name || "Unknown",
          currentStock: stock.full_grown_available || 0,
          status:
            (stock.full_grown_available || 0) < 10
              ? ("critical" as const)
              : (stock.full_grown_available || 0) < 25
                ? ("low" as const)
                : ("good" as const),
        }))
        .filter((alert) => alert.status !== "good") || []

    return NextResponse.json({
      dailySales,
      breedPerformance,
      hatchingTrends,
      monthlyTrends,
      stockAlerts,
    })
  } catch (error) {
    console.error("Error in analytics API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
