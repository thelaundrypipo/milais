import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  try {
    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from("daily_chick_pricing")
      .select(`
        *,
        chick_breeds (
          name,
          price
        )
      `)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching pricing data:", error)
      return NextResponse.json({ error: "Failed to fetch pricing data" }, { status: 500 })
    }

    const pricing =
      data?.map((item) => ({
        ...item,
        breed_name: item.chick_breeds?.name || "Unknown Breed",
        base_price: item.base_price || item.chick_breeds?.price || 3.5,
      })) || []

    return NextResponse.json({ pricing })
  } catch (error) {
    console.error("Error in pricing API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createAdminClient()
    const body = await request.json()

    let basePrice = body.base_price

    // If base_price is not provided or is null/undefined, fetch from breed catalogue
    if (!basePrice || basePrice === null || basePrice === undefined || isNaN(Number(basePrice))) {
      const { data: breedData, error: breedError } = await supabase
        .from("chick_breeds")
        .select("price")
        .eq("id", body.breed_id)
        .single()

      if (breedError || !breedData) {
        console.error("Error fetching breed data:", breedError)
        return NextResponse.json({ error: "Failed to fetch breed price data" }, { status: 400 })
      }

      // Parse the price from the breed data (it might be a string)
      const breedPrice =
        typeof breedData.price === "string"
          ? Number.parseFloat(breedData.price.replace(/[^0-9.-]/g, ""))
          : Number(breedData.price)

      basePrice = breedPrice && !isNaN(breedPrice) ? breedPrice : 3.5 // Default fallback
    }

    // Ensure basePrice is a valid number
    basePrice = Number(basePrice)
    if (isNaN(basePrice) || basePrice <= 0) {
      console.error("Invalid base price after validation:", basePrice)
      return NextResponse.json({ error: "Invalid base price provided" }, { status: 400 })
    }

    // Calculate daily prices based on base price and factor
    const factor = body.daily_price_factor / 100 // Updated to use correct field name
    const dailyPrices = [basePrice]

    for (let i = 1; i < 7; i++) {
      dailyPrices.push(dailyPrices[i - 1] * (1 + factor))
    }

    const pricingData = {
      breed_id: body.breed_id,
      base_price: basePrice,
      daily_price_factor: body.daily_price_factor, // Updated field name
      price_day_1: dailyPrices[0], // Updated column name
      price_day_2: dailyPrices[1], // Updated column name
      price_day_3: dailyPrices[2], // Updated column name
      price_day_4: dailyPrices[3], // Updated column name
      price_day_5: dailyPrices[4], // Updated column name
      price_day_6: dailyPrices[5], // Updated column name
      price_day_7: dailyPrices[6], // Updated column name
      effective_date: new Date().toISOString().split("T")[0], // Add required field
      is_active: true, // Add required field
    }

    const { data: existingPricing } = await supabase
      .from("daily_chick_pricing")
      .select("id")
      .eq("breed_id", body.breed_id)
      .single()

    let result
    if (existingPricing) {
      // Update existing record
      const { data, error } = await supabase
        .from("daily_chick_pricing")
        .update(pricingData)
        .eq("breed_id", body.breed_id)
        .select(`
          *,
          chick_breeds (
            name,
            price
          )
        `)
        .single()

      result = { data, error }
    } else {
      // Insert new record
      const { data, error } = await supabase
        .from("daily_chick_pricing")
        .insert(pricingData)
        .select(`
          *,
          chick_breeds (
            name,
            price
          )
        `)
        .single()

      result = { data, error }
    }

    if (result.error) {
      console.error("Error creating/updating pricing:", result.error)
      return NextResponse.json({ error: "Failed to save pricing data" }, { status: 500 })
    }

    const pricing = {
      ...result.data,
      breed_name: result.data.chick_breeds?.name || "Unknown Breed",
    }

    return NextResponse.json({ pricing })
  } catch (error) {
    console.error("Error in pricing POST API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
