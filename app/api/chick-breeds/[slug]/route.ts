import { NextResponse } from "next/server"
import { getChickBreedBySlug } from "@/lib/chick-data"

export async function GET(request: Request, { params }: { params: { slug: string } }) {
  try {
    const breed = await getChickBreedBySlug(params.slug)

    if (!breed) {
      return NextResponse.json({ error: "Breed not found" }, { status: 404 })
    }

    return NextResponse.json(breed)
  } catch (error) {
    console.error("Error fetching breed:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
