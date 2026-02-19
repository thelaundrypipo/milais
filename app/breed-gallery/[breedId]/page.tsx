import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { createAdminClient } from "@/lib/supabase/admin"

interface BreedGalleryPageProps {
  params: Promise<{
    breedId: string
  }>
}

async function getBreedGalleryImages(breedId: string) {
  const supabase = createAdminClient()

  const { data: images, error } = await supabase
    .from("breed_gallery")
    .select("*")
    .eq("breed_id", breedId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching breed gallery images:", error)
    return []
  }

  return images || []
}

async function getBreedInfo(breedId: string) {
  const supabase = createAdminClient()

  const { data: breed, error } = await supabase.from("chick_breeds").select("name").eq("id", breedId).single()

  if (error) {
    console.error("Error fetching breed info:", error)
    return null
  }

  return breed
}

export default async function BreedGalleryPage({ params }: BreedGalleryPageProps) {
  const { breedId } = await params
  const [images, breed] = await Promise.all([getBreedGalleryImages(breedId), getBreedInfo(breedId)])

  if (!breed) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-4 flex justify-between items-center bg-white text-black">
        <Link href="/" className="text-2xl font-bold text-milais-brown">
          <Image
            src="/images/milais-poultry-logo.png"
            alt="Milais Poultry Pure Breeds Logo"
            width={150}
            height={40}
            className="h-auto"
          />
        </Link>
        <nav className="hidden md:flex items-center space-x-6">
          <Link href="/" className="hover:text-milais-orange">
            Home
          </Link>
          <Link href="/catalogue" className="hover:text-milais-orange">
            Shop
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="py-16 px-4 md:px-8 bg-milais-cream">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center mb-8">
            <Button asChild variant="outline" className="mr-4 bg-transparent">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Link>
            </Button>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-4 text-milais-brown">{breed.name} Gallery</h1>
          <p className="text-xl text-center text-gray-600 mb-12">Explore our collection of {breed.name} images</p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-16 px-4 md:px-8">
        <div className="max-w-6xl mx-auto">
          {images.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-xl text-gray-600">No images available for this breed yet.</p>
              <Button asChild className="mt-4 bg-milais-orange hover:bg-milais-orange/90">
                <Link href="/">Back to Home</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {images.map((image) => (
                <Card key={image.id} className="overflow-hidden shadow-lg">
                  <div className="relative w-full aspect-square bg-gray-200">
                    <Image
                      src={image.image_url || "/placeholder.svg"}
                      alt={image.caption || `${breed.name} image`}
                      fill
                      className="object-cover transition-transform hover:scale-105"
                    />
                  </div>
                  {image.caption && (
                    <div className="p-4">
                      <p className="text-gray-700">{image.caption}</p>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
