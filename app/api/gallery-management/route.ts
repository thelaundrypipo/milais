import { type NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"

// GET - List all gallery images with breed info
export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient()
    const { searchParams } = new URL(request.url)
    const breedId = searchParams.get("breedId")

    let query = supabase
      .from("breed_gallery")
      .select(`
        *,
        chick_breeds (
          id,
          name
        )
      `)
      .order("sort_order", { ascending: true })

    if (breedId) {
      query = query.eq("breed_id", breedId)
    }

    const { data, error } = await query

    if (error) {
      console.error("Error fetching gallery images:", error)
      return NextResponse.json({ error: "Failed to fetch gallery images" }, { status: 500 })
    }

    return NextResponse.json({ images: data || [] })
  } catch (error) {
    console.error("Gallery fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Add new gallery image
export async function POST(request: NextRequest) {
  try {
    const supabase = createAdminClient()
    const formData = await request.formData()

    const breedId = formData.get("breedId") as string
    const imageUrl = formData.get("imageUrl") as string
    const caption = formData.get("caption") as string
    const isRepresentative = formData.get("isRepresentative") === "true"

    if (!breedId || !imageUrl) {
      return NextResponse.json({ error: "Breed ID and image URL are required" }, { status: 400 })
    }

    // If this is set as representative, unset others for this breed
    if (isRepresentative) {
      await supabase.from("breed_gallery").update({ is_representative: false }).eq("breed_id", breedId)
    }

    // Get the next sort order
    const { data: maxSort } = await supabase
      .from("breed_gallery")
      .select("sort_order")
      .eq("breed_id", breedId)
      .order("sort_order", { ascending: false })
      .limit(1)

    const nextSortOrder = (maxSort?.[0]?.sort_order || 0) + 1

    const { data, error } = await supabase
      .from("breed_gallery")
      .insert({
        breed_id: breedId,
        image_url: imageUrl,
        caption: caption || null,
        is_representative: isRepresentative,
        sort_order: nextSortOrder,
      })
      .select()
      .single()

    if (error) {
      console.error("Error adding gallery image:", error)
      return NextResponse.json({ error: "Failed to add gallery image" }, { status: 500 })
    }

    return NextResponse.json({ image: data })
  } catch (error) {
    console.error("Gallery add error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
