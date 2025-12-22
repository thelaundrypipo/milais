"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { revalidatePath } from "next/cache"

export async function toggleFeaturedBreed(breedId: string, shouldBeFeatured: boolean) {
  try {
    const supabase = createAdminClient()

    if (shouldBeFeatured) {
      // Check current featured breeds count
      const { data: existingFeatured, error: countError } = await supabase
        .from("featured_chick_breeds")
        .select("id, chick_breed_id")

      if (countError) {
        console.error("Error checking featured breeds count:", countError)
        throw new Error("Failed to check featured breeds count")
      }

      // Check if this breed is already featured
      const isAlreadyFeatured = existingFeatured?.some((featured) => featured.chick_breed_id === breedId)

      if (isAlreadyFeatured) {
        return {
          success: false,
          error: "This breed is already featured",
        }
      }

      // Check count limit
      const currentCount = existingFeatured?.length || 0
      if (currentCount >= 3) {
        return {
          success: false,
          error: "Maximum of 3 breeds can be featured. Please remove one first.",
        }
      }

      // Add to featured breeds
      const nextDisplayOrder = currentCount + 1

      const { data, error } = await supabase
        .from("featured_chick_breeds")
        .insert([
          {
            chick_breed_id: breedId,
            display_order: nextDisplayOrder,
          },
        ])
        .select()
        .single()

      if (error) {
        console.error("Error adding featured breed:", error)
        throw new Error(`Failed to add featured breed: ${error.message}`)
      }

      // Revalidate paths
      revalidatePath("/dashboard")
      revalidatePath("/")
      revalidatePath("/api/chick-breeds/featured")

      return { success: true, data }
    } else {
      // Remove from featured breeds
      const { error } = await supabase.from("featured_chick_breeds").delete().eq("chick_breed_id", breedId)

      if (error) {
        console.error("Error removing featured breed:", error)
        throw new Error(`Failed to remove featured breed: ${error.message}`)
      }

      // Reorder remaining featured breeds
      const { data: remainingFeatured, error: fetchError } = await supabase
        .from("featured_chick_breeds")
        .select("id")
        .order("display_order", { ascending: true })

      if (fetchError) {
        console.error("Error fetching remaining featured breeds:", fetchError)
      } else if (remainingFeatured) {
        // Update display orders to be sequential
        for (let i = 0; i < remainingFeatured.length; i++) {
          await supabase
            .from("featured_chick_breeds")
            .update({ display_order: i + 1 })
            .eq("id", remainingFeatured[i].id)
        }
      }

      // Revalidate paths
      revalidatePath("/dashboard")
      revalidatePath("/")
      revalidatePath("/api/chick-breeds/featured")

      return { success: true }
    }
  } catch (error) {
    console.error("Error in toggleFeaturedBreed:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function debugFeaturedBreeds() {
  try {
    const supabase = createAdminClient()

    // Get all featured breeds
    const { data: featured, error: featuredError } = await supabase
      .from("featured_chick_breeds")
      .select(`
        *,
        chick_breeds (name)
      `)
      .order("display_order")

    if (featuredError) {
      console.error("Error fetching featured breeds:", featuredError)
      return { success: false, error: featuredError.message }
    }

    // Get all breeds
    const { data: allBreeds, error: breedsError } = await supabase.from("chick_breeds").select("id, name")

    if (breedsError) {
      console.error("Error fetching all breeds:", breedsError)
      return { success: false, error: breedsError.message }
    }

    return {
      success: true,
      data: {
        featuredBreeds: featured,
        allBreeds: allBreeds,
        featuredCount: featured?.length || 0,
        totalBreeds: allBreeds?.length || 0,
      },
    }
  } catch (error) {
    console.error("Error in debugFeaturedBreeds:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function initializeFeaturedBreeds() {
  try {
    const supabase = createAdminClient()

    // Clear existing featured breeds
    await supabase.from("featured_chick_breeds").delete().neq("id", "00000000-0000-0000-0000-000000000000")

    // Get first 3 breeds
    const { data: breeds, error: breedsError } = await supabase
      .from("chick_breeds")
      .select("id")
      .order("created_at", { ascending: true })
      .limit(3)

    if (breedsError) {
      console.error("Error fetching breeds for initialization:", breedsError)
      throw new Error("Failed to fetch breeds for initialization")
    }

    if (!breeds || breeds.length === 0) {
      return { success: true, initialized: 0 }
    }

    // Add them as featured
    const featuredBreeds = breeds.map((breed, index) => ({
      chick_breed_id: breed.id,
      display_order: index + 1,
    }))

    const { error: insertError } = await supabase.from("featured_chick_breeds").insert(featuredBreeds)

    if (insertError) {
      console.error("Error initializing featured breeds:", insertError)
      throw new Error("Failed to initialize featured breeds")
    }

    console.log("Successfully initialized featured breeds:", featuredBreeds)

    revalidatePath("/dashboard")
    revalidatePath("/")
    revalidatePath("/api/chick-breeds/featured")

    return { success: true, initialized: breeds.length }
  } catch (error) {
    console.error("Error in initializeFeaturedBreeds:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function reorderFeaturedBreeds(breedIds: string[]) {
  try {
    const supabase = createAdminClient()

    // Update display orders based on the new order
    for (let i = 0; i < breedIds.length; i++) {
      const { error } = await supabase
        .from("featured_chick_breeds")
        .update({ display_order: i + 1 })
        .eq("chick_breed_id", breedIds[i])

      if (error) {
        console.error(`Error updating display order for breed ${breedIds[i]}:`, error)
        throw new Error("Failed to reorder featured breeds")
      }
    }

    revalidatePath("/dashboard")
    revalidatePath("/")
    revalidatePath("/api/chick-breeds/featured")

    return { success: true }
  } catch (error) {
    console.error("Error in reorderFeaturedBreeds:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}
