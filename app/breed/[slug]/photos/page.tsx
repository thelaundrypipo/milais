"use client"

import { use, useEffect, useState } from "react"
import Link from "next/link"
import { useChickBreedBySlug } from "@/hooks/use-chick-breed-by-slug"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

type GalleryItem = { url: string; path: string; name?: string }

export default function BreedPhotosPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const { breed, isLoading, isError } = useChickBreedBySlug(slug)
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function load() {
      if (!breed?.id) return
      setLoading(true)
      try {
        const prefix = `breeds/${breed.id}/gallery`
        const p = new URLSearchParams({ bucket: "chick-images", prefix, limit: "100", order: "desc" })
        const res = await fetch(`/api/storage/list?${p.toString()}`, { cache: "no-store" })
        const data = (await res.json()) as { items?: GalleryItem[] }
        const list = data.items || []
        setItems(list)
      } catch {
        setItems([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [breed?.id])

  if (isLoading) {
    return (
      <div className="min-h-screen container mx-auto px-4 py-8">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-6" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="aspect-square bg-gray-200 animate-pulse rounded" />
          ))}
        </div>
      </div>
    )
  }

  if (isError || !breed) {
    return (
      <div className="min-h-screen container mx-auto px-4 py-8">
        <Button asChild variant="outline" className="mb-6 bg-transparent">
          <Link href={`/breed/${slug}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Breed
          </Link>
        </Button>
        <p className="text-red-600">Breed not found.</p>
      </div>
    )
  }

  // Slice to 9 on desktop; mobile will naturally show fewer per row (2 columns).
  const display = items.slice(0, 9)

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8">
        <Button asChild variant="outline" className="mb-6 bg-transparent">
          <Link href={`/breed/${slug}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Breed
          </Link>
        </Button>

        <header className="mb-6">
          <h1 className="text-4xl font-bold text-milais-brown">{breed.name}</h1>
          <p className="text-muted-foreground mt-1">Photos of this breed</p>
        </header>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="aspect-square bg-gray-200 animate-pulse rounded" />
            ))}
          </div>
        ) : display.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {display.map((it) => (
              <div key={it.path} className="rounded-lg border overflow-hidden bg-white">
                <img
                  src={it.url || "/placeholder.svg?height=300&width=300&query=breed-gallery"}
                  alt={it.name || breed.name}
                  className="w-full aspect-square object-cover bg-gray-50"
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No photos uploaded yet for this breed.</p>
        )}
      </div>
    </div>
  )
}
