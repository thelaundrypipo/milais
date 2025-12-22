import { createClient, type SupabaseClient } from "@supabase/supabase-js"

// Server-only Supabase client using the service role key.
// Do not import this in Client Components.
let adminClient: SupabaseClient | null = null

export function createAdminClient(): SupabaseClient {
  if (adminClient) return adminClient

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url) throw new Error("Supabase admin client: SUPABASE_URL/NEXT_PUBLIC_SUPABASE_URL is missing")
  if (!serviceKey) throw new Error("Supabase admin client: SUPABASE_SERVICE_ROLE_KEY is missing")

  adminClient = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch }, // use native fetch in Node 18+/Next.js
  })

  return adminClient
}
