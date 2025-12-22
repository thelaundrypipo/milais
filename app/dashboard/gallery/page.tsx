"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, ImageIcon } from "lucide-react"
import { BreedGalleryManager } from "@/components/breed-gallery-manager"

interface Breed {
  id: string
  name: string
  slug: string
}

export default function GalleryManagementPage() {
  const [breeds, setBreeds] = useState<Breed[]>([])
  const [selectedBreed, setSelectedBreed] = useState<Breed | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBreeds = async () => {
      try {
        const response = await fetch("/api/chick-breeds")
        const data = await response.json()
        if (data.breeds) {
          setBreeds(data.breeds)
        }
      } catch (error) {
        console.error("Error fetching breeds:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchBreeds()
  }, [])

  const filteredBreeds = breeds.filter((breed) => breed.name.toLowerCase().includes(searchTerm.toLowerCase()))

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading breeds...</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Gallery Management</h1>
        <p className="text-muted-foreground">
          Manage gallery images for each breed. Upload images and set representative photos for the website gallery.
        </p>
      </div>

      {!selectedBreed ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Select a Breed to Manage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search breeds..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBreeds.map((breed) => (
                <Card
                  key={breed.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedBreed(breed)}
                >
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-center">{breed.name}</h3>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredBreeds.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">No breeds found matching "{searchTerm}"</div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setSelectedBreed(null)}>
              ← Back to Breed Selection
            </Button>
          </div>

          <BreedGalleryManager breedId={selectedBreed.id} breedName={selectedBreed.name} />
        </div>
      )}
    </div>
  )
}
