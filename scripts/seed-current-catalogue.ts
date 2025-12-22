import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

const currentCatalogue = [
  {
    name: "Boschveld",
    price: "$4.50",
    short_description: "Indigenous South African breed, excellent foragers and hardy birds",
    long_description:
      "Boschveld chickens are an indigenous South African breed known for their exceptional hardiness and foraging abilities. They are well-adapted to African conditions and are excellent for free-range systems.",
    breed_info: {
      Origin: "South Africa",
      Size: "Medium to Large",
      Weight: "2.5-3.5 kg",
      Temperament: "Hardy, independent",
    },
    care_info: {
      Housing: "Minimal housing required, excellent free-range",
      Feeding: "Excellent foragers, minimal supplemental feed needed",
      Health: "Very disease resistant",
    },
    environment_info: {
      Climate: "Excellent heat tolerance, drought resistant",
      Space: "Free-range preferred",
      "Egg Production": "180-220 eggs per year",
    },
  },
  {
    name: "Koekoek",
    price: "$4.25",
    short_description: "South African dual-purpose breed with distinctive barred plumage",
    long_description:
      "Koekoek chickens are a popular South African breed with distinctive black and white barred plumage. They are excellent dual-purpose birds, good for both eggs and meat production.",
    breed_info: {
      Origin: "South Africa",
      Size: "Large",
      Weight: "3-4 kg",
      Temperament: "Calm, friendly",
    },
    care_info: {
      Housing: "Standard housing, good in confinement or free-range",
      Feeding: "Standard layer feed",
      Health: "Hardy and disease resistant",
    },
    environment_info: {
      Climate: "Heat tolerant, adaptable",
      Space: "Adaptable to various systems",
      "Egg Production": "200-250 eggs per year",
    },
  },
  {
    name: "Potchefstroom Koekoek",
    price: "$4.75",
    short_description: "Improved strain of Koekoek with better production characteristics",
    long_description:
      "The Potchefstroom Koekoek is an improved strain of the traditional Koekoek breed, developed for better production characteristics while maintaining the hardiness of the original breed.",
    breed_info: {
      Origin: "South Africa (Potchefstroom)",
      Size: "Large",
      Weight: "3.5-4.5 kg",
      Temperament: "Docile, good mothers",
    },
    care_info: {
      Housing: "Standard housing requirements",
      Feeding: "Layer feed with 16-18% protein",
      Health: "Very hardy, low mortality",
    },
    environment_info: {
      Climate: "Excellent heat tolerance",
      Space: "Good for both intensive and extensive systems",
      "Egg Production": "220-280 eggs per year",
    },
  },
]

async function seedCurrentCatalogue() {
  try {
    console.log("Starting to seed current catalogue...")

    for (const breed of currentCatalogue) {
      const { data, error } = await supabase.from("chick_breeds").insert([breed]).select()

      if (error) {
        console.error(`Error inserting ${breed.name}:`, error)
      } else {
        console.log(`Successfully inserted ${breed.name}`)
      }
    }

    console.log("Finished seeding current catalogue!")
  } catch (error) {
    console.error("Error seeding current catalogue:", error)
  }
}

seedCurrentCatalogue()
