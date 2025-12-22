import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { data: invoice, error } = await supabase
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

    if (error) {
      console.error("Error fetching invoice:", error)
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    return NextResponse.json(invoice)
  } catch (error) {
    console.error("Error in GET /api/invoices/[id]:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()

    const { data: invoice, error } = await supabase.from("invoices").update(body).eq("id", params.id).select().single()

    if (error) {
      console.error("Error updating invoice:", error)
      return NextResponse.json({ error: "Failed to update invoice" }, { status: 500 })
    }

    return NextResponse.json(invoice)
  } catch (error) {
    console.error("Error in PUT /api/invoices/[id]:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Delete invoice items first (due to foreign key constraint)
    await supabase.from("invoice_items").delete().eq("invoice_id", params.id)

    // Delete invoice
    const { error } = await supabase.from("invoices").delete().eq("id", params.id)

    if (error) {
      console.error("Error deleting invoice:", error)
      return NextResponse.json({ error: "Failed to delete invoice" }, { status: 500 })
    }

    return NextResponse.json({ message: "Invoice deleted successfully" })
  } catch (error) {
    console.error("Error in DELETE /api/invoices/[id]:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
