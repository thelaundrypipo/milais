import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { bucket?: string; paths?: string[] }
    const bucket = body.bucket || "chick-images"
    const paths = body.paths || []
    if (!paths.length) {
      return NextResponse.json({ error: "No paths provided" }, { status: 400 })
    }

    const supabase = createAdminClient()
    const { error } = await supabase.storage.from(bucket).remove(paths)
    if (error) {
      console.error("[/api/storage/delete] error:", error.message)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error("[/api/storage/delete] unexpected error:", msg)
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 })
  }
}
