import { NextResponse } from "next/server"
import { getChickBreedById } from "@/lib/chick-data"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const breed = await getChickBreedById(params.id)

    if (!breed) {
      return NextResponse.json({ error: "Breed not found" }, { status: 404 })
    }

    return NextResponse.json(breed)
  } catch (error) {
    console.error("Error fetching breed:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
