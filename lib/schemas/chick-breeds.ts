import { z } from "zod"

// Base schema for chick breed
export const chickBreedSchema = z.object({
  name: z.string().min(1, "Name is required").max(255, "Name must be less than 255 characters"),
  price: z.string().min(1, "Price is required"),
  image: z.string().optional(),
  short_description: z.string().optional(),
  long_description: z.string().optional(),
  breed_info: z.string().optional(), // Accept as string, will be parsed to JSON
  care_info: z.string().optional(), // Accept as string, will be parsed to JSON
  environment_info: z.string().optional(), // Accept as string, will be parsed to JSON
})

// Schema for creating a new chick breed
export const newChickBreedSchema = chickBreedSchema

// Schema for updating an existing chick breed
export const updateChickBreedSchema = chickBreedSchema.extend({
  id: z.string().uuid("Invalid ID format"),
})

export type ChickBreedFormData = z.infer<typeof chickBreedSchema>
export type NewChickBreedData = z.infer<typeof newChickBreedSchema>
export type UpdateChickBreedData = z.infer<typeof updateChickBreedSchema>
