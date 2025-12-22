"use client"

import { useState, useEffect } from "react"

interface BreedGalleryItem {
  id: string
  breed_id: string
  breed_name: string
  image_url: string
  caption: string
  is_representative: boolean
  created_at: string
}

export function useBreedGallery() {
  const [galleryItems, setGalleryItems] = useState<BreedGalleryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isError, setIsError] = useState(false)

  useEffect(() => {
    async function fetchBreedGallery() {
      try {
        setIsLoading(true)
        const response = await fetch("/api/gallery-management")
        if (!response.ok) {
          throw new Error("Failed to fetch breed gallery")
        }
        const data = await response.json()

        const transformedItems =
          data.images
            ?.filter((item: any) => item.is_representative)
            ?.map((item: any) => ({
              id: item.id,
              breed_id: item.breed_id,
              breed_name: item.chick_breeds?.name || "Unknown Breed",
              image_url: item.image_url,
              caption: item.caption || "",
              is_representative: item.is_representative,
              created_at: item.created_at,
            })) || []

        setGalleryItems(transformedItems)
        setIsError(false)
      } catch (error) {
        console.error("Error fetching breed gallery:", error)
        setIsError(true)
      } finally {
        setIsLoading(false)
      }
    }

    fetchBreedGallery()
  }, [])

  return { galleryItems, isLoading, isError }
}
