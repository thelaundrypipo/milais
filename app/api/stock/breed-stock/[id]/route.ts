import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()
    const body = await request.json()

    const { breed_id, month_year, full_grown_available, notes } = body

    if (!breed_id || !month_year || full_grown_available === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Convert month_year to first day of month
    const monthDate = new Date(month_year)
    monthDate.setDate(1)

    const { data, error } = await supabase
      .from("breed_stock")
      .update({
        breed_id,
        month_year: monthDate.toISOString().split("T")[0],
        full_grown_available,
        notes,
      })
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      console.error("Error updating breed stock:", error)
      return NextResponse.json({ error: "Failed to update breed stock entry" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in breed stock PUT:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()

    const { error } = await supabase.from("breed_stock").delete().eq("id", params.id)

    if (error) {
      console.error("Error deleting breed stock:", error)
      return NextResponse.json({ error: "Failed to delete breed stock entry" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in breed stock DELETE:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
