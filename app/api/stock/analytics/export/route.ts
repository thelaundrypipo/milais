import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import jsPDF from "jspdf"
import "jspdf-autotable"

declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const timeRange = Number.parseInt(searchParams.get("timeRange") || "30")
    const breed = searchParams.get("breed") || "all"

    const supabase = createAdminClient()
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - timeRange)

    // Fetch analytics data
    const { data: purchaseData } = await supabase
      .from("chick_purchases")
      .select(`
        chick_age_days,
        quantity_sold,
        total_amount,
        price_per_chick,
        purchase_date,
        customer_name,
        chick_breeds (name)
      `)
      .gte("purchase_date", cutoffDate.toISOString().split("T")[0])
      .order("purchase_date", { ascending: false })

    const { data: stockData } = await supabase.from("breed_stock").select(`
        quantity_available,
        month_year,
        chick_breeds (name)
      `)

    const { data: hatchingData } = await supabase
      .from("egg_hatching_records")
      .select(`
        week_start_date,
        eggs_set,
        eggs_hatched,
        hatch_rate,
        chick_breeds (name)
      `)
      .gte("week_start_date", cutoffDate.toISOString().split("T")[0])
      .order("week_start_date", { ascending: false })

    // Create PDF
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.width
    const pageHeight = doc.internal.pageSize.height

    // Header/Letterhead
    doc.setFillColor(34, 139, 34) // Forest green background
    doc.rect(0, 0, pageWidth, 40, "F")

    // Company name
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(24)
    doc.setFont("helvetica", "bold")
    doc.text("MILAIS POULTRY", pageWidth / 2, 20, { align: "center" })

    // Subtitle
    doc.setFontSize(12)
    doc.setFont("helvetica", "normal")
    doc.text("Premium Poultry & Chick Breeding", pageWidth / 2, 30, { align: "center" })

    // Report title and date
    doc.setTextColor(0, 0, 0)
    doc.setFontSize(18)
    doc.setFont("helvetica", "bold")
    doc.text("Stock Management Report", pageWidth / 2, 55, { align: "center" })

    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, 65, { align: "center" })
    doc.text(`Report Period: Last ${timeRange} days`, pageWidth / 2, 72, { align: "center" })

    let yPosition = 85

    // Summary Statistics
    const totalRevenue = purchaseData?.reduce((sum, p) => sum + p.total_amount, 0) || 0
    const totalQuantity = purchaseData?.reduce((sum, p) => sum + p.quantity_sold, 0) || 0
    const avgPrice = totalQuantity > 0 ? totalRevenue / totalQuantity : 0

    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("Summary Statistics", 20, yPosition)
    yPosition += 10

    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.text(`Total Revenue: $${totalRevenue.toFixed(2)}`, 20, yPosition)
    doc.text(`Total Chicks Sold: ${totalQuantity}`, 120, yPosition)
    yPosition += 7
    doc.text(`Average Price per Chick: $${avgPrice.toFixed(2)}`, 20, yPosition)
    yPosition += 15

    // Recent Sales Table
    if (purchaseData && purchaseData.length > 0) {
      doc.setFontSize(14)
      doc.setFont("helvetica", "bold")
      doc.text("Recent Sales", 20, yPosition)
      yPosition += 5

      const salesTableData = purchaseData
        .slice(0, 10)
        .map((purchase) => [
          new Date(purchase.purchase_date).toLocaleDateString(),
          purchase.customer_name || "N/A",
          purchase.chick_breeds?.name || "Unknown",
          `Day ${purchase.chick_age_days}`,
          purchase.quantity_sold.toString(),
          `$${purchase.total_amount.toFixed(2)}`,
        ])

      doc.autoTable({
        startY: yPosition,
        head: [["Date", "Customer", "Breed", "Age", "Quantity", "Amount"]],
        body: salesTableData,
        theme: "striped",
        headStyles: { fillColor: [34, 139, 34] },
        styles: { fontSize: 8 },
        margin: { left: 20, right: 20 },
      })

      yPosition = (doc as any).lastAutoTable.finalY + 15
    }

    // Current Stock Levels
    if (stockData && stockData.length > 0) {
      // Check if we need a new page
      if (yPosition > pageHeight - 60) {
        doc.addPage()
        yPosition = 20
      }

      doc.setFontSize(14)
      doc.setFont("helvetica", "bold")
      doc.text("Current Stock Levels", 20, yPosition)
      yPosition += 5

      const stockTableData = stockData.map((stock) => [
        stock.chick_breeds?.name || "Unknown",
        stock.month_year,
        stock.quantity_available.toString(),
        stock.quantity_available < 10 ? "Critical" : stock.quantity_available < 25 ? "Low" : "Good",
      ])

      doc.autoTable({
        startY: yPosition,
        head: [["Breed", "Month/Year", "Available", "Status"]],
        body: stockTableData,
        theme: "striped",
        headStyles: { fillColor: [34, 139, 34] },
        styles: { fontSize: 8 },
        margin: { left: 20, right: 20 },
      })

      yPosition = (doc as any).lastAutoTable.finalY + 15
    }

    // Hatching Records
    if (hatchingData && hatchingData.length > 0) {
      // Check if we need a new page
      if (yPosition > pageHeight - 60) {
        doc.addPage()
        yPosition = 20
      }

      doc.setFontSize(14)
      doc.setFont("helvetica", "bold")
      doc.text("Recent Hatching Records", 20, yPosition)
      yPosition += 5

      const hatchingTableData = hatchingData
        .slice(0, 10)
        .map((record) => [
          new Date(record.week_start_date).toLocaleDateString(),
          record.chick_breeds?.name || "Unknown",
          record.eggs_set.toString(),
          record.eggs_hatched.toString(),
          `${record.hatch_rate.toFixed(1)}%`,
        ])

      doc.autoTable({
        startY: yPosition,
        head: [["Week Start", "Breed", "Eggs Set", "Hatched", "Hatch Rate"]],
        body: hatchingTableData,
        theme: "striped",
        headStyles: { fillColor: [34, 139, 34] },
        styles: { fontSize: 8 },
        margin: { left: 20, right: 20 },
      })
    }

    // Footer
    const pageCount = doc.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(128, 128, 128)
      doc.text(`Page ${i} of ${pageCount}`, pageWidth - 30, pageHeight - 10)
      doc.text("Milais Poultry - Stock Management System", 20, pageHeight - 10)
    }

    const pdfBuffer = doc.output("arraybuffer")

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="milais-poultry-stock-report-${new Date().toISOString().split("T")[0]}.pdf"`,
      },
    })
  } catch (error) {
    console.error("Error generating PDF report:", error)
    return NextResponse.json({ error: "Failed to generate PDF report" }, { status: 500 })
  }
}
