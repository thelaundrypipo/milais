import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type Query = {
  bucket: string
  prefix?: string
  limit?: number
  order?: "asc" | "desc"
  sort?: "name" | "updated_at"
}

function paramsFromUrl(url: string): Query {
  const u = new URL(url)
  const bucket = u.searchParams.get("bucket") || "chick-images"
  const prefix = u.searchParams.get("prefix") || ""
  const limit = Number(u.searchParams.get("limit") || "1000")
  const order = (u.searchParams.get("order") as Query["order"]) || "desc"
  const sort = (u.searchParams.get("sort") as Query["sort"]) || "updated_at"
  return { bucket, prefix, limit, order, sort }
}

export async function GET(request: Request) {
  try {
    const { bucket, prefix, limit, order, sort } = paramsFromUrl(request.url)
    const supabase = createAdminClient()

    // Recursively list files within prefix. Supabase returns folders as
    // items with null metadata; files have metadata with size, mimetype, etc.
    async function listRecursive(
      path: string,
    ): Promise<{ name: string; path: string; url: string; updated_at?: string | null }[]> {
      const { data, error } = await supabase.storage.from(bucket).list(path, {
        limit,
        offset: 0,
        sortBy: { column: sort, order },
      })
      if (error) throw error

      const out: { name: string; path: string; url: string; updated_at?: string | null }[] = []
      for (const entry of data || []) {
        const isFile = !!entry.metadata // folders have metadata === null
        const childPath = path ? `${path}/${entry.name}` : entry.name

        if (isFile) {
          const { data: pub } = supabase.storage.from(bucket).getPublicUrl(childPath)
          out.push({
            name: entry.name,
            path: childPath,
            url: pub.publicUrl,
            updated_at: (entry as any).updated_at ?? null,
          })
        } else {
          const nested = await listRecursive(childPath)
          out.push(...nested)
        }
      }
      return out
    }

    const items = await listRecursive(prefix || "")
    return NextResponse.json({ items }, { status: 200 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error("[/api/storage/list] error:", msg)
    return NextResponse.json({ error: "Failed to list images" }, { status: 500 })
  }
}
