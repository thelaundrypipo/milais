import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()
    const body = await request.json()

    // Get current pricing data
    const { data: currentData } = await supabase
      .from("daily_chick_pricing")
      .select("base_price")
      .eq("breed_id", params.id)
      .single()

    const basePrice = currentData?.base_price || 3.5
    const factor = body.daily_factor_percentage / 100
    const dailyPrices = [basePrice]

    for (let i = 1; i < 7; i++) {
      dailyPrices.push(dailyPrices[i - 1] * (1 + factor))
    }

    const updateData = {
      daily_factor_percentage: body.daily_factor_percentage,
      day_1_price: dailyPrices[0],
      day_2_price: dailyPrices[1],
      day_3_price: dailyPrices[2],
      day_4_price: dailyPrices[3],
      day_5_price: dailyPrices[4],
      day_6_price: dailyPrices[5],
      day_7_price: dailyPrices[6],
      updated_at: new Date().toISOString(),
    }

    const { data, error } = await supabase
      .from("daily_chick_pricing")
      .update(updateData)
      .eq("breed_id", params.id)
      .select(`
        *,
        chick_breeds (
          name,
          price
        )
      `)
      .single()

    if (error) {
      console.error("Error updating pricing:", error)
      return NextResponse.json({ error: "Failed to update pricing" }, { status: 500 })
    }

    const pricing = {
      ...data,
      breed_name: data.chick_breeds?.name || "Unknown Breed",
    }

    return NextResponse.json({ pricing })
  } catch (error) {
    console.error("Error in pricing PUT API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()

    const { error } = await supabase.from("daily_chick_pricing").delete().eq("breed_id", params.id)

    if (error) {
      console.error("Error deleting pricing:", error)
      return NextResponse.json({ error: "Failed to delete pricing" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in pricing DELETE API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
