import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  try {
    const supabase = createAdminClient()

    // Get all breeds that are marked as available soon and not unavailable
    const { data: breeds, error } = await supabase
      .from("chick_breeds")
      .select("*")
      .eq("is_available_soon", true)
      .neq("availability_status", "not_available")
      .order("available_date", { ascending: true })

    if (error) {
      console.error("[/api/chick-breeds/upcoming] Error fetching upcoming breeds:", error)
      return NextResponse.json({ error: "Failed to fetch upcoming breeds" }, { status: 500 })
    }

    return NextResponse.json(breeds ?? [], {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store, max-age=0",
      },
    })
  } catch (err) {
    console.error("[/api/chick-breeds/upcoming] Unexpected error:", err)
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 })
  }
}
