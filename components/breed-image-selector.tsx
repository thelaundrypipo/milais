"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Images, Upload } from "lucide-react"
import SupabaseImageUploader from "@/components/supabase-image-uploader"

interface BreedGalleryImage {
  id: string
  image_url: string
  caption: string | null
  is_representative: boolean
}

interface BreedImageSelectorProps {
  breedId: string
  value: string
  onChange: (url: string) => void
  label?: string
  helperText?: string
}

export function BreedImageSelector({
  breedId,
  value,
  onChange,
  label = "Primary Image",
  helperText = "Upload a new image or select from your gallery",
}: BreedImageSelectorProps) {
  const [galleryImages, setGalleryImages] = useState<BreedGalleryImage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  // Fetch gallery images for this breed
  useEffect(() => {
    if (isOpen && breedId) {
      fetchGalleryImages()
    }
  }, [isOpen, breedId])

  const fetchGalleryImages = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/gallery-management?breedId=${breedId}`)
      if (response.ok) {
        const data = await response.json()
        setGalleryImages(data.images || [])
      }
    } catch (error) {
      console.error("Error fetching gallery images:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGallerySelect = (imageUrl: string) => {
    onChange(imageUrl)
    setIsOpen(false)
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{label}</label>

      {/* Current image preview */}
      {value && (
        <div className="relative w-full max-w-sm">
          <div className="aspect-square relative overflow-hidden rounded-lg border">
            <img src={value || "/placeholder.svg"} alt="Current breed image" className="w-full h-full object-cover" />
          </div>
        </div>
      )}

      <div className="flex gap-2">
        {/* Upload new image dialog */}
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Upload className="w-4 h-4 mr-2" />
              Upload New
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Upload New Image</DialogTitle>
            </DialogHeader>
            <SupabaseImageUploader
              value={value}
              onChange={onChange}
              label="Breed Image"
              helperText="Upload, crop, and scale a JPG/PNG (max 8MB)."
              bucket="chick-images"
              folder={`breeds/${breedId}`}
              defaultAspect="4:3"
            />
          </DialogContent>
        </Dialog>

        {/* Select from gallery dialog */}
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Images className="w-4 h-4 mr-2" />
              From Gallery
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Select from Gallery</DialogTitle>
            </DialogHeader>

            <ScrollArea className="h-96">
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="text-sm text-muted-foreground">Loading gallery images...</div>
                </div>
              ) : galleryImages.length === 0 ? (
                <div className="flex items-center justify-center h-32">
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground mb-2">No gallery images found</div>
                    <div className="text-xs text-muted-foreground">Upload images in Gallery Management first</div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4">
                  {galleryImages.map((image) => (
                    <div
                      key={image.id}
                      className="relative group cursor-pointer"
                      onClick={() => handleGallerySelect(image.image_url)}
                    >
                      <div className="aspect-square relative overflow-hidden rounded-lg border-2 border-transparent group-hover:border-primary transition-colors">
                        <img
                          src={image.image_url || "/placeholder.svg"}
                          alt={image.caption || "Gallery image"}
                          className="w-full h-full object-cover"
                        />
                        {image.is_representative && (
                          <Badge className="absolute top-2 left-2 text-xs">Representative</Badge>
                        )}
                        {value === image.image_url && (
                          <Badge className="absolute top-2 right-2 text-xs bg-green-500">Selected</Badge>
                        )}
                      </div>
                      {image.caption && (
                        <div className="mt-1 text-xs text-muted-foreground truncate">{image.caption}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>

      {helperText && <div className="text-xs text-muted-foreground">{helperText}</div>}
    </div>
  )
}
