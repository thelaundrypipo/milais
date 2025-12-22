"use server"

import { revalidatePath } from "next/cache"
import { createAdminClient } from "@/lib/supabase/admin"

const HOME_BANNER_KEY = "home"

export type HomeBanner = {
  key: string
  headline: string
  image_url: string | null
  active: boolean
}

export async function saveHomeBanner(formData: FormData) {
  try {
    const headline = (formData.get("headline") || "").toString().trim()
    const image_url = (formData.get("image_url") || "").toString().trim() || null
    const active = (formData.get("active") || "on") === "on"

    if (!headline) {
      return { success: false, error: "Headline cannot be empty." }
    }

    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from("home_banners")
      .upsert(
        {
          key: HOME_BANNER_KEY,
          headline,
          image_url,
          active,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" },
      )
      .select("*")
      .single()

    if (error) {
      console.error("[saveHomeBanner] Supabase error:", error)
      return { success: false, error: "Failed to save banner." }
    }

    // Revalidate homepage and API
    revalidatePath("/")
    revalidatePath("/api/home-banner")

    return { success: true, data }
  } catch (err) {
    console.error("[saveHomeBanner] Unexpected error:", err)
    return { success: false, error: "Unexpected error saving banner." }
  }
}
