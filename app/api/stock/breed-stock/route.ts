import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  try {
    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from("breed_stock")
      .select(`
        *,
        chick_breeds (
          name
        )
      `)
      .order("month_year", { ascending: false })

    if (error) {
      console.error("Error fetching breed stock:", error)
      return NextResponse.json({ error: "Failed to fetch breed stock" }, { status: 500 })
    }

    // Transform the data to include breed name
    const transformedData =
      data?.map((entry) => ({
        ...entry,
        breed_name: entry.chick_breeds?.name || "Unknown Breed",
      })) || []

    return NextResponse.json(transformedData)
  } catch (error) {
    console.error("Error in breed stock GET:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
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
      .insert({
        breed_id,
        month_year: monthDate.toISOString().split("T")[0],
        full_grown_available,
        notes,
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating breed stock:", error)
      return NextResponse.json({ error: "Failed to create breed stock entry" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in breed stock POST:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
