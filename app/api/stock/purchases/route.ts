import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  try {
    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from("chick_purchases")
      .select(`
        *,
        chick_breeds (
          name
        )
      `)
      .order("purchase_date", { ascending: false })

    if (error) {
      console.error("Error fetching purchases:", error)
      return NextResponse.json({ error: "Failed to fetch purchases" }, { status: 500 })
    }

    const purchases =
      data?.map((purchase) => ({
        ...purchase,
        breed_name: purchase.chick_breeds?.name || "Unknown Breed",
      })) || []

    return NextResponse.json({ purchases })
  } catch (error) {
    console.error("Error in purchases API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createAdminClient()
    const body = await request.json()

    const { data, error } = await supabase
      .from("chick_purchases")
      .insert([body])
      .select(`
        *,
        chick_breeds (
          name
        )
      `)
      .single()

    if (error) {
      console.error("Error creating purchase:", error)
      return NextResponse.json({ error: "Failed to create purchase" }, { status: 500 })
    }

    const purchase = {
      ...data,
      breed_name: data.chick_breeds?.name || "Unknown Breed",
    }

    return NextResponse.json({ purchase })
  } catch (error) {
    console.error("Error in purchases POST API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
