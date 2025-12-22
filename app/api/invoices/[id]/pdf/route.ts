import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import jsPDF from "jspdf"
import "jspdf-autotable"

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

// Extend jsPDF type to include autoTable
declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF
  }
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Fetch invoice with customer and items
    const { data: invoice, error: invoiceError } = await supabase
      .from("invoices")
      .select(`
        *,
        customers (
          id,
          name,
          email,
          phone,
          address,
          city,
          state,
          postal_code,
          country,
          tax_number
        )
      `)
      .eq("id", params.id)
      .single()

    if (invoiceError || !invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    // Fetch invoice items
    const { data: items, error: itemsError } = await supabase
      .from("invoice_items")
      .select(`
        *,
        chick_breeds (
          name
        )
      `)
      .eq("invoice_id", params.id)
      .order("created_at", { ascending: true })

    if (itemsError) {
      console.error("Error fetching invoice items:", itemsError)
      return NextResponse.json({ error: "Failed to fetch invoice items" }, { status: 500 })
    }

    // Create PDF
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.width
    const pageHeight = doc.internal.pageSize.height
    let yPosition = 20

    // Header with company branding
    doc.setFillColor(34, 197, 94) // Green color
    doc.rect(0, 0, pageWidth, 40, "F")

    // Company name
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(24)
    doc.setFont("helvetica", "bold")
    doc.text("MILAIS POULTRY", 20, 25)

    // Tagline
    doc.setFontSize(12)
    doc.setFont("helvetica", "normal")
    doc.text("Premium Quality Chicks & Poultry Solutions", 20, 35)

    // Reset text color
    doc.setTextColor(0, 0, 0)
    yPosition = 60

    // Invoice title and number
    doc.setFontSize(20)
    doc.setFont("helvetica", "bold")
    doc.text("INVOICE", 20, yPosition)

    doc.setFontSize(12)
    doc.setFont("helvetica", "normal")
    doc.text(`Invoice #: ${invoice.invoice_number}`, pageWidth - 80, yPosition)
    doc.text(`Date: ${new Date(invoice.invoice_date).toLocaleDateString()}`, pageWidth - 80, yPosition + 8)
    doc.text(`Due Date: ${new Date(invoice.due_date).toLocaleDateString()}`, pageWidth - 80, yPosition + 16)

    yPosition += 35

    // Customer information
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("Bill To:", 20, yPosition)

    yPosition += 10
    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")

    const customer = invoice.customers
    if (customer) {
      doc.text(customer.name, 20, yPosition)
      yPosition += 6

      if (customer.email) {
        doc.text(`Email: ${customer.email}`, 20, yPosition)
        yPosition += 6
      }

      if (customer.phone) {
        doc.text(`Phone: ${customer.phone}`, 20, yPosition)
        yPosition += 6
      }

      if (customer.address) {
        doc.text(`Address: ${customer.address}`, 20, yPosition)
        yPosition += 6

        const addressParts = [customer.city, customer.state, customer.postal_code].filter(Boolean)
        if (addressParts.length > 0) {
          doc.text(addressParts.join(", "), 20, yPosition)
          yPosition += 6
        }

        if (customer.country && customer.country !== "South Africa") {
          doc.text(customer.country, 20, yPosition)
          yPosition += 6
        }
      }

      if (customer.tax_number) {
        doc.text(`Tax Number: ${customer.tax_number}`, 20, yPosition)
        yPosition += 6
      }
    }

    yPosition += 15

    // Invoice items table
    const tableData =
      items?.map((item) => [
        item.description,
        item.quantity.toString(),
        `$${item.unit_price.toFixed(2)}`,
        `$${item.total_price.toFixed(2)}`,
      ]) || []

    doc.autoTable({
      startY: yPosition,
      head: [["Description", "Qty", "Unit Price", "Total"]],
      body: tableData,
      theme: "grid",
      headStyles: {
        fillColor: [34, 197, 94],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      styles: {
        fontSize: 10,
        cellPadding: 5,
      },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { cellWidth: 20, halign: "center" },
        2: { cellWidth: 30, halign: "right" },
        3: { cellWidth: 30, halign: "right" },
      },
    })

    // Get the final Y position after the table
    yPosition = (doc as any).lastAutoTable.finalY + 20

    // Totals section
    const totalsX = pageWidth - 80
    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")

    doc.text("Subtotal:", totalsX - 30, yPosition)
    doc.text(`$${invoice.subtotal.toFixed(2)}`, totalsX, yPosition, { align: "right" })

    yPosition += 8
    doc.text(`Tax (${invoice.tax_rate}%):`, totalsX - 30, yPosition)
    doc.text(`$${invoice.tax_amount.toFixed(2)}`, totalsX, yPosition, { align: "right" })

    yPosition += 8
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text("Total:", totalsX - 30, yPosition)
    doc.text(`$${invoice.total_amount.toFixed(2)}`, totalsX, yPosition, { align: "right" })

    // Terms and conditions
    if (invoice.terms) {
      yPosition += 25
      doc.setFontSize(10)
      doc.setFont("helvetica", "bold")
      doc.text("Terms & Conditions:", 20, yPosition)

      yPosition += 8
      doc.setFont("helvetica", "normal")
      const splitTerms = doc.splitTextToSize(invoice.terms, pageWidth - 40)
      doc.text(splitTerms, 20, yPosition)
    }

    // Footer
    const footerY = pageHeight - 30
    doc.setFontSize(9)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(128, 128, 128)
    doc.text("Thank you for your business!", pageWidth / 2, footerY, { align: "center" })
    doc.text("Milais Poultry - Premium Quality Chicks & Poultry Solutions", pageWidth / 2, footerY + 8, {
      align: "center",
    })

    // Generate PDF buffer
    const pdfBuffer = doc.output("arraybuffer")

    // Return PDF as response
    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Invoice-${invoice.invoice_number}.pdf"`,
      },
    })
  } catch (error) {
    console.error("Error generating PDF:", error)
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 })
  }
}
