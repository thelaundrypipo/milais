"use client"

import { useChickBreedBySlug } from "@/hooks/use-chick-breed-by-slug"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, PhoneIcon as Whatsapp } from "lucide-react"

function BreedDetailLoading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-32 mb-6" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Skeleton className="w-full aspect-square rounded-lg" />

          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <div className="flex gap-4 mt-6">
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 w-32" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function BreedDetailPage({ params }: { params: { slug: string } }) {
  const { breed, isLoading, isError } = useChickBreedBySlug(params.slug)

  if (isLoading) {
    return <BreedDetailLoading />
  }

  if (isError || !breed) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-red-600 mb-4">Breed Not Found</h1>
          <p className="text-gray-600 mb-6">The breed you're looking for doesn't exist.</p>
          <Button asChild>
            <Link href="/catalogue">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Catalogue
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8">
        <Button asChild variant="outline" className="mb-6 bg-transparent">
          <Link href="/catalogue">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Catalogue
          </Link>
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="relative w-full aspect-square bg-gray-200 rounded-lg overflow-hidden">
            <Image
              src={breed.image || "/placeholder.svg?height=400&width=400&text=No Image"}
              alt={breed.name}
              fill
              className="object-cover"
            />
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-bold text-milais-brown">{breed.name}</h1>
            <Badge variant="secondary" className="text-lg px-3 py-1">
              {breed.price}
            </Badge>
            <p className="text-lg text-gray-700">{breed.short_description}</p>
            <p className="text-gray-600">{breed.long_description}</p>

            <div className="flex flex-wrap gap-3 mt-6">
              <Button asChild size="lg" className="bg-milais-orange hover:bg-milais-orange/90 text-white">
                <a href="https://wa.me/263777057838" target="_blank" rel="noopener noreferrer">
                  <Whatsapp className="mr-2 h-5 w-5" />
                  Order Now
                </a>
              </Button>

              <Button asChild variant="outline" size="lg" className="text-xs bg-transparent">
                <Link href={`/breed-gallery/${breed.id}`}>View pictures</Link>
              </Button>

              <Button asChild variant="outline" size="lg">
                <a href="tel:+263777057838">Call Us</a>
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {breed.breed_info && Object.keys(breed.breed_info).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-milais-brown">Breed Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(breed.breed_info).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="font-medium">{key}:</span>
                      <span className="text-gray-600">{value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {breed.care_info && Object.keys(breed.care_info).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-milais-brown">Care Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(breed.care_info).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="font-medium">{key}:</span>
                      <span className="text-gray-600">{value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {breed.environment_info && Object.keys(breed.environment_info).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-milais-brown">Environment Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(breed.environment_info).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="font-medium">{key}:</span>
                      <span className="text-gray-600">{value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
