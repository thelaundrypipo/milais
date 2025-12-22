import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()
    const body = await request.json()

    const { data, error } = await supabase
      .from("chick_purchases")
      .update(body)
      .eq("id", params.id)
      .select(`
        *,
        chick_breeds (
          name
        )
      `)
      .single()

    if (error) {
      console.error("Error updating purchase:", error)
      return NextResponse.json({ error: "Failed to update purchase" }, { status: 500 })
    }

    const purchase = {
      ...data,
      breed_name: data.chick_breeds?.name || "Unknown Breed",
    }

    return NextResponse.json({ purchase })
  } catch (error) {
    console.error("Error in purchase PUT API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()

    const { error } = await supabase.from("chick_purchases").delete().eq("id", params.id)

    if (error) {
      console.error("Error deleting purchase:", error)
      return NextResponse.json({ error: "Failed to delete purchase" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in purchase DELETE API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
