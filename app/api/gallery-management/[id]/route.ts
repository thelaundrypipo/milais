import { type NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"

// PATCH - Update gallery image
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()
    const formData = await request.formData()

    const caption = formData.get("caption") as string
    const isRepresentative = formData.get("isRepresentative") === "true"
    const breedId = formData.get("breedId") as string

    // If this is set as representative, unset others for this breed
    if (isRepresentative && breedId) {
      await supabase.from("breed_gallery").update({ is_representative: false }).eq("breed_id", breedId)
    }

    const { data, error } = await supabase
      .from("breed_gallery")
      .update({
        caption: caption || null,
        is_representative: isRepresentative,
      })
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      console.error("Error updating gallery image:", error)
      return NextResponse.json({ error: "Failed to update gallery image" }, { status: 500 })
    }

    return NextResponse.json({ image: data })
  } catch (error) {
    console.error("Gallery update error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Remove gallery image
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createAdminClient()

    const { error } = await supabase.from("breed_gallery").delete().eq("id", params.id)

    if (error) {
      console.error("Error deleting gallery image:", error)
      return NextResponse.json({ error: "Failed to delete gallery image" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Gallery delete error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
