import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET() {
  try {
    const { data: invoices, error } = await supabase
      .from("invoices")
      .select(`
        *,
        customers (
          id,
          name,
          email,
          phone
        )
      `)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching invoices:", error)
      return NextResponse.json({ error: "Failed to fetch invoices" }, { status: 500 })
    }

    return NextResponse.json(invoices)
  } catch (error) {
    console.error("Error in GET /api/invoices:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { items, ...invoiceData } = body

    if (!invoiceData.customer_id) {
      return NextResponse.json({ error: "Customer ID is required" }, { status: 400 })
    }

    // Get the count of existing invoices to generate a sequential number
    const { count, error: countError } = await supabase.from("invoices").select("*", { count: "exact", head: true })

    if (countError) {
      return NextResponse.json({ error: "Failed to generate invoice number", details: countError }, { status: 500 })
    }

    const invoiceNumber = `INV-${String((count || 0) + 1).padStart(4, "0")}`

    // Create invoice
    const { data: invoice, error: invoiceError } = await supabase
      .from("invoices")
      .insert([{ ...invoiceData, invoice_number: invoiceNumber }])
      .select()
      .single()

    if (invoiceError) {
      console.error("Error creating invoice:", invoiceError)
      return NextResponse.json({ error: "Failed to create invoice", details: invoiceError }, { status: 500 })
    }

    // Create invoice items
    if (items && items.length > 0) {
      const itemsWithInvoiceId = items.map((item: any) => ({
        ...item,
        invoice_id: invoice.id,
      }))

      const { error: itemsError } = await supabase.from("invoice_items").insert(itemsWithInvoiceId)

      if (itemsError) {
        console.error("Error creating invoice items:", itemsError)
        // Rollback invoice creation
        await supabase.from("invoices").delete().eq("id", invoice.id)
        return NextResponse.json({ error: "Failed to create invoice items", details: itemsError }, { status: 500 })
      }
    }

    return NextResponse.json(invoice, { status: 201 })
  } catch (error) {
    console.error("Error in POST /api/invoices:", error)
    return NextResponse.json({ error: "Internal server error", details: error }, { status: 500 })
  }
}
