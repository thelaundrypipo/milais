import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    // Check if environment variables exist
    const diagnostics = {
      supabaseUrl: {
        exists: !!supabaseUrl,
        length: supabaseUrl?.length || 0,
        startsWithHttps: supabaseUrl?.startsWith("https://"),
        endsWithSupabaseCo: supabaseUrl?.includes(".supabase.co"),
        value: supabaseUrl ? `${supabaseUrl.slice(0, 20)}...` : "MISSING",
      },
      supabaseAnonKey: {
        exists: !!supabaseAnonKey,
        length: supabaseAnonKey?.length || 0,
        value: supabaseAnonKey ? `${supabaseAnonKey.slice(0, 20)}...` : "MISSING",
      },
      supabaseServiceRoleKey: {
        exists: !!supabaseServiceRoleKey,
        length: supabaseServiceRoleKey?.length || 0,
        value: supabaseServiceRoleKey ? `${supabaseServiceRoleKey.slice(0, 20)}...` : "MISSING",
      },
    }

    // Try to create a Supabase client
    let clientCreationError = null
    try {
      const { createClient } = await import("@supabase/supabase-js")

      if (!supabaseUrl || !supabaseServiceRoleKey) {
        throw new Error("Missing required environment variables")
      }

      const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })

      // Try a simple query
      const { data, error } = await supabase.from("chick_breeds").select("id").limit(1)

      if (error) {
        clientCreationError = error.message
      } else {
        diagnostics.queryTest = {
          success: true,
          recordsFound: data?.length || 0,
        }
      }
    } catch (err: any) {
      clientCreationError = err.message
    }

    return NextResponse.json({
      status: clientCreationError ? "error" : "success",
      error: clientCreationError,
      diagnostics,
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "error",
        error: error.message,
        stack: error.stack,
      },
      { status: 500 },
    )
  }
}
