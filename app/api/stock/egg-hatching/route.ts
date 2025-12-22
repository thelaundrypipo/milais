import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  try {
    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from("egg_hatching_records")
      .select(`
        *,
        chick_breeds (
          name
        )
      `)
      .order("week_start_date", { ascending: false })

    if (error) {
      console.error("Error fetching egg hatching records:", error)
      return NextResponse.json({ error: "Failed to fetch egg hatching records" }, { status: 500 })
    }

    // Transform the data to include breed name
    const transformedData =
      data?.map((record) => ({
        ...record,
        breed_name: record.chick_breeds?.name || "Unknown Breed",
      })) || []

    return NextResponse.json(transformedData)
  } catch (error) {
    console.error("Error in egg hatching GET:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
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
      .insert({
        breed_id,
        week_start_date: weekDate.toISOString().split("T")[0],
        eggs_hatched,
        hatch_rate,
        notes,
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating egg hatching record:", error)
      return NextResponse.json({ error: "Failed to create egg hatching record" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in egg hatching POST:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
