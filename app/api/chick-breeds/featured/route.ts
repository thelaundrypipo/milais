import { NextResponse } from "next/server"
import { getFeaturedChickBreeds } from "@/lib/chick-data"

export async function GET() {
  try {
    const featuredBreeds = await getFeaturedChickBreeds()
    return NextResponse.json(featuredBreeds, { status: 200 })
  } catch (error) {
    console.error("Failed to fetch featured chick breeds:", error)
    return NextResponse.json({ error: "Failed to fetch featured chick breeds" }, { status: 500 })
  }
}
