import { type NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()
    const body = await request.json()

    const { availability_status, available_date, days_until_ready, is_available_soon } = body

    const { data, error } = await supabase
      .from("chick_breeds")
      .update({
        availability_status,
        available_date,
        days_until_ready,
        is_available_soon,
        availability_updated_at: new Date().toISOString(),
      })
      .eq("id", params.id)
      .select()

    if (error) {
      console.error("[v0] Error updating availability:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[v0] Error in availability update:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
