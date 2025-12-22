import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET() {
  try {
    // Get the most recent catalogue file
    const { data: file, error } = await supabase
      .from("catalogue_files")
      .select("*")
      .order("uploaded_at", { ascending: false })
      .limit(1)
      .single()

    if (error || !file) {
      // Fallback to static file if no uploaded catalogue exists
      return NextResponse.redirect(
        new URL("/milais-poultry-catalogue.pdf", process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"),
      )
    }

    // Redirect to the uploaded catalogue file
    return NextResponse.redirect(file.url)
  } catch (error) {
    console.error("Error in GET /api/catalogue-download:", error)
    // Fallback to static file on error
    return NextResponse.redirect(
      new URL("/milais-poultry-catalogue.pdf", process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"),
    )
  }
}
