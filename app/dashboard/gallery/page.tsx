"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, ImageIcon, ArrowLeft } from "lucide-react"
import { BreedGalleryManager } from "@/components/breed-gallery-manager"

interface Breed {
  id: string
  name: string
  slug: string
  image?: string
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
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {!selectedBreed ? (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Gallery Management</h1>
              <p className="text-muted-foreground mt-1">
                Select a breed to manage its photo gallery.
              </p>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search breeds..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {filteredBreeds.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">No breeds found matching "{searchTerm}"</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredBreeds.map((breed) => (
                <div
                  key={breed.id}
                  onClick={() => setSelectedBreed(breed)}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-lg bg-gray-100 cursor-pointer hover:shadow-lg transition-all"
                >
                  <img
                    src={breed.image || "/placeholder.svg"}
                    alt={breed.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                  <div className="absolute bottom-0 left-0 p-4 w-full bg-gradient-to-t from-black/70 to-transparent">
                    <p className="text-white font-medium text-center drop-shadow-md group-hover:scale-105 transition-transform">
                      {breed.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setSelectedBreed(null)} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Gallery
            </Button>
          </div>

          <BreedGalleryManager breedId={selectedBreed.id} breedName={selectedBreed.name} />
        </div>
      )}
    </div>
  )
}
