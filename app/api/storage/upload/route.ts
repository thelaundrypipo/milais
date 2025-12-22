import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

function safeSegment(s: string) {
  return s
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9.\-_]/g, "")
}

export async function POST(request: Request) {
  try {
    const form = await request.formData()
    const file = form.get("file")
    const bucket = (form.get("bucket") as string) || "chick-images"
    const folderInput = (form.get("folder") as string) || "breeds"
    const folder = safeSegment(folderInput).slice(0, 255) || "breeds"

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const supabase = createAdminClient()
    const datePrefix = new Date().toISOString().slice(0, 10)
    const uuid = "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}`
    const name = safeSegment(file.name || "image")
    const path = `${folder}/${datePrefix}/${uuid}-${name}`

    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: "3600",
      contentType: file.type || "application/octet-stream",
      upsert: false,
    })

    if (uploadError) {
      console.error("[/api/storage/upload] upload error:", uploadError.message)
      return NextResponse.json({ error: uploadError.message }, { status: 400 })
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return NextResponse.json({ url: data.publicUrl, path }, { status: 200 })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error("[/api/storage/upload] unexpected error:", message)
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 })
  }
}
