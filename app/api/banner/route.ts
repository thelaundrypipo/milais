import { createAdminClient } from "@/lib/supabase/admin"
import { type NextRequest, NextResponse } from "next/server"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const supabase = createAdminClient()

    // Upload with a consistent filename so we can easily reference it
    const fileName = `homepage-banner.${file.name.split(".").pop()}`

    const { data, error } = await supabase.storage.from("chick-images").upload(`banners/${fileName}`, file, {
      upsert: true, // Replace existing file
    })

    if (error) {
      console.error("Upload error:", error)
      return NextResponse.json({ error: "Upload failed" }, { status: 500 })
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from("chick-images").getPublicUrl(`banners/${fileName}`)

    return NextResponse.json({
      success: true,
      url: publicUrl,
      message: "Banner image updated successfully",
    })
  } catch (error) {
    console.error("Banner upload error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const supabase = createAdminClient()

    // List files in banners folder to find the current banner
    const { data, error } = await supabase.storage.from("chick-images").list("banners")

    if (error) {
      return NextResponse.json({ error: "Failed to fetch banner" }, { status: 500 })
    }

    // Find the homepage banner file
    const bannerFile = data?.find((file) => file.name.startsWith("homepage-banner"))

    if (!bannerFile) {
      return NextResponse.json({ url: "/images/hero-background.jpeg" }) // Default fallback
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("chick-images").getPublicUrl(`banners/${bannerFile.name}`)

    return NextResponse.json({ url: publicUrl })
  } catch (error) {
    console.error("Banner fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
