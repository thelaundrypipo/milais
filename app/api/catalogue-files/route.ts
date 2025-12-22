import { type NextRequest, NextResponse } from "next/server"
import { put } from "@vercel/blob"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET() {
  try {
    const { data: files, error } = await supabase
      .from("catalogue_files")
      .select("*")
      .order("uploaded_at", { ascending: false })

    if (error) {
      console.error("Error fetching catalogue files:", error)
      return NextResponse.json({ error: "Failed to fetch files" }, { status: 500 })
    }

    return NextResponse.json(files || [])
  } catch (error) {
    console.error("Error in GET /api/catalogue-files:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF files are allowed" }, { status: 400 })
    }

    if (file.size > 10 * 1024 * 1024) {
      // 10MB limit
      return NextResponse.json({ error: "File size must be less than 10MB" }, { status: 400 })
    }

    // Upload to Vercel Blob
    const blob = await put(`catalogue-${Date.now()}-${file.name}`, file, {
      access: "public",
    })

    // Save to database
    const { data: catalogueFile, error } = await supabase
      .from("catalogue_files")
      .insert({
        filename: file.name,
        url: blob.url,
        file_size: file.size,
        uploaded_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      console.error("Error saving catalogue file to database:", error)
      return NextResponse.json({ error: "Failed to save file" }, { status: 500 })
    }

    return NextResponse.json({
      id: catalogueFile.id,
      filename: catalogueFile.filename,
      url: catalogueFile.url,
      uploadedAt: catalogueFile.uploaded_at,
      fileSize: catalogueFile.file_size,
    })
  } catch (error) {
    console.error("Error in POST /api/catalogue-files:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
