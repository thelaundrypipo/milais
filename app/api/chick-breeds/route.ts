import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  try {
    const supabase = createAdminClient()

    // Get all breeds
    const { data: breeds, error: breedsError } = await supabase
      .from("chick_breeds")
      .select("*")
      .order("name", { ascending: true })

    if (breedsError) {
      console.error("[/api/chick-breeds] Error fetching breeds:", breedsError)
      return NextResponse.json({ error: "Failed to fetch breeds" }, { status: 500 })
    }

    // Get featured mapping
    const { data: featured, error: featuredError } = await supabase
      .from("featured_chick_breeds")
      .select("chick_breed_id, display_order")

    if (featuredError) {
      console.error("[/api/chick-breeds] Error fetching featured:", featuredError)
      return NextResponse.json({ error: "Failed to fetch featured" }, { status: 500 })
    }

    const featuredMap = new Map<string, number>()
    for (const f of featured ?? []) {
      featuredMap.set(f.chick_breed_id, f.display_order)
    }

    const combined = (breeds ?? []).map((b) => {
      const is_featured = featuredMap.has(b.id)
      const display_order = featuredMap.get(b.id) ?? null
      return {
        ...b,
        is_featured,
        display_order,
      }
    })

    const featuredCount = combined.filter((b) => b.is_featured).length

    return new NextResponse(JSON.stringify({ breeds: combined, featuredCount }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        // Avoid stale data in dashboard list
        "Cache-Control": "no-store, max-age=0",
      },
    })
  } catch (err) {
    console.error("[/api/chick-breeds] Unexpected error:", err)
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 })
  }
}
