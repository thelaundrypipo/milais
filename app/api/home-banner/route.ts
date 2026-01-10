import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

const HOME_BANNER_KEY = "home"

export async function GET() {
  try {
    let supabase
    try {
      supabase = createAdminClient()
    } catch (clientError) {
      console.error("[GET /api/home-banner] Failed to create Supabase client:", clientError)
      // Return fallback data if client creation fails
      return NextResponse.json(
        {
          headline: "Raising Quality from Day One",
          image_url: "/images/poultry-banner-3.png",
          active: true,
        },
        {
          status: 200,
          headers: { "cache-control": "no-store" },
        },
      )
    }

    const { data, error } = await supabase.from("home_banners").select("*").eq("key", HOME_BANNER_KEY).maybeSingle()

    if (error) {
      console.error("[GET /api/home-banner] Supabase query error:", error)
      // Return fallback data on query error
      return NextResponse.json(
        {
          headline: "Raising Quality from Day One",
          image_url: "/images/poultry-banner-3.png",
          active: true,
        },
        {
          status: 200,
          headers: { "cache-control": "no-store" },
        },
      )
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

    return NextResponse.json(payload, {
      status: 200,
      headers: { "cache-control": "no-store" },
    })
  } catch (err) {
    console.error("[GET /api/home-banner] Unexpected error:", err)
    // Return fallback data on any error
    return NextResponse.json(
      {
        headline: "Raising Quality from Day One",
        image_url: "/images/poultry-banner-3.png",
        active: true,
      },
      {
        status: 200,
        headers: { "cache-control": "no-store" },
      },
    )
  }
}
