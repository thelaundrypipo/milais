import { createClient } from "@supabase/supabase-js"

export function createAdminClient() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !serviceKey) {
    console.error("[Supabase Admin] Missing environment variables:", {
      hasUrl: !!url,
      hasServiceKey: !!serviceKey,
    })
    throw new Error("Missing Supabase environment variables")
  }

  try {
    new URL(url)
  } catch (e) {
    console.error("[Supabase Admin] Invalid SUPABASE_URL format:", url)
    throw new Error("Invalid Supabase URL format")
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
