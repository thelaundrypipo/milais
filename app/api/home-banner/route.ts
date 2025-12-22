import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

const HOME_BANNER_KEY = "home"

// GET /api/home-banner -> returns current banner config (no-store)
export async function GET() {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase.from("home_banners").select("*").eq("key", HOME_BANNER_KEY).maybeSingle()

    if (error) {
      console.error("[GET /api/home-banner] Supabase error:", error)
    }

    const payload = data
      ? {
          headline: data.headline as string,
          image_url: (data.image_url as string) || "/images/poultry-banner-3.png",
          active: data.active as boolean,
        }
      : {
          headline: "Raising Quality from Day One",
          image_url: "/images/poultry-banner-3.png",
          active: true,
        }

    return new NextResponse(JSON.stringify(payload), {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      },
    })
  } catch (err) {
    console.error("[GET /api/home-banner] Unexpected error:", err)
    return NextResponse.json(
      { error: "Failed to load banner" },
      {
        status: 500,
        headers: { "cache-control": "no-store" },
      },
    )
  }
}
