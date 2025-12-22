import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

const chickBreeds = [
  {
    name: "Rhode Island Red",
    short_description: "Hardy, dual-purpose breed known for excellent egg production",
    long_description:
      "Rhode Island Reds are one of the most popular chicken breeds in America. They are known for their hardiness, good nature, and excellent egg production. These birds are dual-purpose, meaning they're good for both egg and meat production.",
    price: 3.5,
    egg_color: "Brown",
    egg_production: 250,
    image: "/placeholder.svg?height=200&width=200&text=Rhode+Island+Red",
  },
  {
    name: "Leghorn",
    short_description: "Excellent white egg layers, active and hardy birds",
    long_description:
      "Leghorns are excellent egg layers, producing large white eggs. They are active, hardy birds that do well in both hot and cold climates. Originally from Italy, they are now one of the most popular commercial egg-laying breeds.",
    price: 3.25,
    egg_color: "White",
    egg_production: 280,
    image: "/placeholder.svg?height=200&width=200&text=Leghorn",
  },
  {
    name: "Buff Orpington",
    short_description: "Gentle, friendly birds excellent for families with children",
    long_description:
      "Buff Orpingtons are known for their gentle, friendly nature, making them excellent for families with children. They are good layers of brown eggs and also make excellent mothers. These birds are cold-hardy and do well in various climates.",
    price: 4.0,
    egg_color: "Brown",
    egg_production: 200,
    image: "/placeholder.svg?height=200&width=200&text=Buff+Orpington",
  },
  {
    name: "Sussex",
    short_description: "Calm, friendly birds that are excellent foragers",
    long_description:
      "Sussex chickens are calm, friendly birds that make excellent backyard chickens. They are good layers and excellent foragers, making them economical to keep. They come in several color varieties and are known for their docile temperament.",
    price: 3.75,
    egg_color: "Brown",
    egg_production: 220,
    image: "/placeholder.svg?height=200&width=200&text=Sussex",
  },
  {
    name: "Australorp",
    short_description: "World record holders for egg production, calm and friendly",
    long_description:
      "Australorps hold the world record for egg production, with one hen laying 364 eggs in 365 days. They are calm, friendly birds that do well in confinement or free-range situations. Originally developed in Australia from Black Orpington stock.",
    price: 3.8,
    egg_color: "Brown",
    egg_production: 250,
    image: "/placeholder.svg?height=200&width=200&text=Australorp",
  },
  {
    name: "Plymouth Rock",
    short_description: "Dual-purpose breed, excellent mothers and good egg layers",
    long_description:
      "Plymouth Rock chickens are excellent dual-purpose birds, good for both eggs and meat. They are known for being excellent mothers and are good egg layers. They are hardy, friendly birds that do well in various climates and are great for beginners.",
    price: 3.6,
    egg_color: "Brown",
    egg_production: 200,
    image: "/placeholder.svg?height=200&width=200&text=Plymouth+Rock",
  },
]

async function seedChickBreeds() {
  try {
    console.log("Starting to seed chick breeds...")

    for (const breed of chickBreeds) {
      const { data, error } = await supabase.from("chick_breeds").insert([breed]).select()

      if (error) {
        console.error(`Error inserting ${breed.name}:`, error)
      } else {
        console.log(`Successfully inserted ${breed.name}`)
      }
    }

    console.log("Finished seeding chick breeds!")
  } catch (error) {
    console.error("Error seeding chick breeds:", error)
  }
}

seedChickBreeds()
