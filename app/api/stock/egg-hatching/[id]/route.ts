import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()
    const body = await request.json()

    const { breed_id, week_start_date, eggs_hatched, hatch_rate, notes } = body

    if (!breed_id || !week_start_date || eggs_hatched === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Ensure week_start_date is a Monday
    const weekDate = new Date(week_start_date)
    const dayOfWeek = weekDate.getDay()
    if (dayOfWeek !== 1) {
      // Adjust to Monday
      const monday = new Date(weekDate)
      monday.setDate(weekDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1))
      weekDate.setTime(monday.getTime())
    }

    const { data, error } = await supabase
      .from("egg_hatching_records")
      .update({
        breed_id,
        week_start_date: weekDate.toISOString().split("T")[0],
        eggs_hatched,
        hatch_rate,
        notes,
      })
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      console.error("Error updating egg hatching record:", error)
      return NextResponse.json({ error: "Failed to update egg hatching record" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in egg hatching PUT:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()

    const { error } = await supabase.from("egg_hatching_records").delete().eq("id", params.id)

    if (error) {
      console.error("Error deleting egg hatching record:", error)
      return NextResponse.json({ error: "Failed to delete egg hatching record" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in egg hatching DELETE:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
