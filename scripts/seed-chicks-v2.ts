import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

const chickBreeds = [
  {
    name: "Rhode Island Red",
    price: "$3.50",
    short_description: "Hardy, dual-purpose breed known for excellent egg production",
    long_description:
      "Rhode Island Reds are one of the most popular chicken breeds in America. They are known for their hardiness, good nature, and excellent egg production. These birds are dual-purpose, meaning they're good for both egg and meat production.",
    breed_info: {
      Origin: "United States",
      Size: "Large",
      Weight: "6.5-8.5 lbs",
      Temperament: "Calm, friendly",
    },
    care_info: {
      Housing: "Standard coop with 4 sq ft per bird",
      Feeding: "Layer feed with 16-18% protein",
      Health: "Generally hardy, watch for mites",
    },
    environment_info: {
      Climate: "Cold hardy, heat tolerant",
      Space: "Free-range preferred",
      "Egg Production": "250-300 eggs per year",
    },
  },
  {
    name: "Leghorn",
    price: "$3.25",
    short_description: "Excellent white egg layers, active and hardy birds",
    long_description:
      "Leghorns are excellent egg layers, producing large white eggs. They are active, hardy birds that do well in both hot and cold climates. Originally from Italy, they are now one of the most popular commercial egg-laying breeds.",
    breed_info: {
      Origin: "Italy",
      Size: "Medium",
      Weight: "4.5-6 lbs",
      Temperament: "Active, flighty",
    },
    care_info: {
      Housing: "Secure coop, good flyers",
      Feeding: "High protein layer feed",
      Health: "Very hardy breed",
    },
    environment_info: {
      Climate: "Excellent heat tolerance",
      Space: "Active foragers",
      "Egg Production": "280-320 eggs per year",
    },
  },
]

async function seedChickBreeds() {
  try {
    console.log("Starting to seed chick breeds v2...")

    // Clear existing data
    const { error: deleteError } = await supabase
      .from("chick_breeds")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000") // Delete all records

    if (deleteError) {
      console.error("Error clearing existing data:", deleteError)
    }

    for (const breed of chickBreeds) {
      const { data, error } = await supabase.from("chick_breeds").insert([breed]).select()

      if (error) {
        console.error(`Error inserting ${breed.name}:`, error)
      } else {
        console.log(`Successfully inserted ${breed.name}`)
      }
    }

    console.log("Finished seeding chick breeds v2!")
  } catch (error) {
    console.error("Error seeding chick breeds:", error)
  }
}

seedChickBreeds()
