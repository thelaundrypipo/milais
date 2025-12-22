import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export interface ChickBreed {
  id: string
  name: string
  price: string
  image?: string
  short_description?: string
  long_description?: string
  breed_info?: Record<string, string>
  care_info?: Record<string, string>
  environment_info?: Record<string, string>
  is_featured?: boolean
  display_order?: number
}

export interface FeaturedBreed {
  id: string
  chick_breed_id: string
  display_order: number
  created_at: string
  updated_at: string
  chick_breed: ChickBreed
}

export async function getChickBreeds(): Promise<ChickBreed[]> {
  const supabase = await createClient()

  try {
    // Get all breeds first
    const { data: breeds, error: breedsError } = await supabase
      .from("chick_breeds")
      .select("*")
      .order("name", { ascending: true })

    if (breedsError) {
      console.error("Error fetching chick breeds:", breedsError)
      return []
    }

    // Get featured breeds separately
    const { data: featuredBreeds, error: featuredError } = await supabase
      .from("featured_chick_breeds")
      .select("chick_breed_id, display_order")

    if (featuredError) {
      console.error("Error fetching featured breeds:", featuredError)
      // Continue without featured info rather than failing completely
    }

    // Create a map of featured breeds for quick lookup
    const featuredMap = new Map()
    if (featuredBreeds) {
      featuredBreeds.forEach((featured) => {
        featuredMap.set(featured.chick_breed_id, featured.display_order)
      })
    }

    // Combine the data
    const combinedBreeds = breeds.map((breed) => {
      const isFeatured = featuredMap.has(breed.id)
      const displayOrder = featuredMap.get(breed.id) || null
      return {
        ...breed,
        is_featured: isFeatured,
        display_order: displayOrder,
      }
    }) as ChickBreed[]

    return combinedBreeds
  } catch (error) {
    console.error("Error in getChickBreeds:", error)
    return []
  }
}

export async function getFeaturedChickBreeds(): Promise<ChickBreed[]> {
  const supabase = createAdminClient()

  try {
    const { data, error } = await supabase
      .from("featured_chick_breeds")
      .select(`
        display_order,
        chick_breeds (
          id,
          name,
          price,
          image,
          short_description,
          long_description,
          breed_info,
          care_info,
          environment_info
        )
      `)
      .order("display_order", { ascending: true })

    if (error) {
      console.error("Error fetching featured chick breeds:", error)
      return []
    }

    if (!data || data.length === 0) {
      return []
    }

    // Transform the data to return just the breed info with featured metadata
    const transformedData = data
      .filter((item) => item.chick_breeds) // Filter out any null breeds
      .map((featured: any) => ({
        ...featured.chick_breeds,
        is_featured: true,
        display_order: featured.display_order,
      })) as ChickBreed[]

    return transformedData
  } catch (error) {
    console.error("Error in getFeaturedChickBreeds:", error)
    return []
  }
}

export async function getChickBreedById(id: string): Promise<ChickBreed | null> {
  const supabase = await createClient()

  try {
    // Get the breed
    const { data: breed, error: breedError } = await supabase.from("chick_breeds").select("*").eq("id", id).single()

    if (breedError) {
      console.error("Error fetching chick breed by ID:", breedError)
      return null
    }

    // Check if it's featured
    const { data: featured, error: featuredError } = await supabase
      .from("featured_chick_breeds")
      .select("display_order")
      .eq("chick_breed_id", id)
      .single()

    if (featuredError && featuredError.code !== "PGRST116") {
      // PGRST116 is "not found" which is expected for non-featured breeds
      console.error("Error checking featured status:", featuredError)
    }

    return {
      ...breed,
      is_featured: !!featured,
      display_order: featured?.display_order || null,
    } as ChickBreed
  } catch (error) {
    console.error("Error in getChickBreedById:", error)
    return null
  }
}

export async function getChickBreedBySlug(slug: string): Promise<ChickBreed | null> {
  const supabase = await createClient()

  try {
    // Convert slug back to name format
    const nameFromSlug = slug
      .replace(/-/g, " ")
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")

    // Get the breed
    const { data: breed, error: breedError } = await supabase
      .from("chick_breeds")
      .select("*")
      .eq("name", nameFromSlug)
      .single()

    if (breedError) {
      console.error("Error fetching chick breed by slug:", breedError)
      return null
    }

    // Check if it's featured
    const { data: featured, error: featuredError } = await supabase
      .from("featured_chick_breeds")
      .select("display_order")
      .eq("chick_breed_id", breed.id)
      .single()

    if (featuredError && featuredError.code !== "PGRST116") {
      console.error("Error checking featured status:", featuredError)
    }

    return {
      ...breed,
      is_featured: !!featured,
      display_order: featured?.display_order || null,
    } as ChickBreed
  } catch (error) {
    console.error("Error in getChickBreedBySlug:", error)
    return null
  }
}
