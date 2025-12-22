"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { newChickBreedSchema, updateChickBreedSchema } from "@/lib/schemas/chick-breeds"
import { revalidatePath } from "next/cache"

export async function createChickBreed(formData: FormData) {
  try {
    const supabase = createAdminClient()

    // Extract and validate form data
    const rawData = {
      name: formData.get("name") as string,
      price: formData.get("price") as string,
      image: formData.get("image") as string,
      short_description: formData.get("short_description") as string,
      long_description: formData.get("long_description") as string,
      breed_info: formData.get("breed_info") as string,
      care_info: formData.get("care_info") as string,
      environment_info: formData.get("environment_info") as string,
    }

    const validatedData = newChickBreedSchema.parse(rawData)

    // Parse JSON string fields into objects
    const processedData = {
      ...validatedData,
      breed_info: validatedData.breed_info ? JSON.parse(validatedData.breed_info) : {},
      care_info: validatedData.care_info ? JSON.parse(validatedData.care_info) : {},
      environment_info: validatedData.environment_info ? JSON.parse(validatedData.environment_info) : {},
    }

    const { data, error } = await supabase.from("chick_breeds").insert([processedData]).select().single()

    if (error) {
      console.error("Error creating chick breed:", error)
      throw new Error("Failed to create chick breed")
    }

    revalidatePath("/dashboard/catalogue")
    return { success: true, data }
  } catch (error) {
    console.error("Error in createChickBreed:", error)
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" }
  }
}

export async function updateChickBreed(formData: FormData) {
  try {
    const supabase = createAdminClient()

    // Extract and validate form data
    const rawData = {
      id: formData.get("id") as string,
      name: formData.get("name") as string,
      price: formData.get("price") as string,
      image: formData.get("image") as string,
      short_description: formData.get("short_description") as string,
      long_description: formData.get("long_description") as string,
      breed_info: formData.get("breed_info") as string,
      care_info: formData.get("care_info") as string,
      environment_info: formData.get("environment_info") as string,
    }

    const validatedData = updateChickBreedSchema.parse(rawData)

    // Parse JSON string fields into objects
    const processedData = {
      ...validatedData,
      breed_info: validatedData.breed_info ? JSON.parse(validatedData.breed_info) : {},
      care_info: validatedData.care_info ? JSON.parse(validatedData.care_info) : {},
      environment_info: validatedData.environment_info ? JSON.parse(validatedData.environment_info) : {},
    }

    const { id, ...updateData } = processedData

    const { data, error } = await supabase.from("chick_breeds").update(updateData).eq("id", id).select().single()

    if (error) {
      console.error("Error updating chick breed:", error)
      throw new Error("Failed to update chick breed")
    }

    revalidatePath("/dashboard/catalogue")
    revalidatePath(`/dashboard/catalogue/${id}/edit`)
    return { success: true, data }
  } catch (error) {
    console.error("Error in updateChickBreed:", error)
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" }
  }
}

export async function deleteChickBreed(id: string) {
  try {
    const supabase = createAdminClient()

    const { error } = await supabase.from("chick_breeds").delete().eq("id", id)

    if (error) {
      console.error("Error deleting chick breed:", error)
      throw new Error("Failed to delete chick breed")
    }

    revalidatePath("/dashboard/catalogue")
    return { success: true }
  } catch (error) {
    console.error("Error in deleteChickBreed:", error)
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" }
  }
}
