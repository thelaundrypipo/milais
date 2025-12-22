"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { Trash2, Upload, Star, Plus, Save } from "lucide-react"
import { SupabaseImageUploader } from "@/components/supabase-image-uploader"

interface GalleryImage {
  id: string
  breed_id: string
  image_url: string
  caption: string | null
  is_representative: boolean
  sort_order: number
  chick_breeds?: {
    id: string
    name: string
    slug: string
  }
}

interface StagedImage {
  tempId: string
  imageUrl: string
  caption: string
  isRepresentative: boolean
}

interface BreedGalleryManagerProps {
  breedId: string
  breedName: string
}

export function BreedGalleryManager({ breedId, breedName }: BreedGalleryManagerProps) {
  const [images, setImages] = useState<GalleryImage[]>([])
  const [stagedImages, setStagedImages] = useState<StagedImage[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const fetchImages = async () => {
    try {
      const response = await fetch(`/api/gallery-management?breedId=${breedId}`)
      const data = await response.json()
      if (data.images) {
        setImages(data.images)
      }
    } catch (error) {
      console.error("Error fetching gallery images:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchImages()
  }, [breedId])

  const handleImageUpload = async (imageUrl: string) => {
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const newStagedImage: StagedImage = {
      tempId,
      imageUrl,
      caption: "",
      isRepresentative: images.length === 0 && stagedImages.length === 0,
    }
    setStagedImages((prev) => [...prev, newStagedImage])
  }

  const handleMultipleImageUpload = async (files: FileList) => {
    setUploading(true)
    setUploadProgress(0)

    const totalFiles = files.length
    const newStagedImages: StagedImage[] = []

    for (let i = 0; i < totalFiles; i++) {
      const file = files[i]
      try {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("folder", `breed-gallery/${breedId}`)

        const response = await fetch("/api/storage/upload", {
          method: "POST",
          body: formData,
        })

        if (response.ok) {
          const data = await response.json()
          const tempId = `temp-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 9)}`
          newStagedImages.push({
            tempId,
            imageUrl: data.url,
            caption: "",
            isRepresentative: images.length === 0 && stagedImages.length === 0 && i === 0,
          })
        }

        setUploadProgress(((i + 1) / totalFiles) * 100)
      } catch (error) {
        console.error(`Error uploading file ${file.name}:`, error)
      }
    }

    setStagedImages((prev) => [...prev, ...newStagedImages])
    setUploading(false)
    setUploadProgress(0)
  }

  const updateStagedImage = (tempId: string, updates: Partial<StagedImage>) => {
    setStagedImages((prev) => prev.map((img) => (img.tempId === tempId ? { ...img, ...updates } : img)))
  }

  const removeStagedImage = (tempId: string) => {
    setStagedImages((prev) => prev.filter((img) => img.tempId !== tempId))
  }

  const saveAllStagedImages = async () => {
    if (stagedImages.length === 0) return

    setSaving(true)
    try {
      for (const stagedImage of stagedImages) {
        const formData = new FormData()
        formData.append("breedId", breedId)
        formData.append("imageUrl", stagedImage.imageUrl)
        formData.append("caption", stagedImage.caption)
        formData.append("isRepresentative", stagedImage.isRepresentative.toString())

        await fetch("/api/gallery-management", {
          method: "POST",
          body: formData,
        })
      }

      setStagedImages([])
      await fetchImages()
    } catch (error) {
      console.error("Error saving staged images:", error)
    } finally {
      setSaving(false)
    }
  }

  const updateImage = async (imageId: string, updates: Partial<GalleryImage>) => {
    try {
      const formData = new FormData()
      formData.append("breedId", breedId)
      if (updates.caption !== undefined) formData.append("caption", updates.caption || "")
      if (updates.is_representative !== undefined)
        formData.append("isRepresentative", updates.is_representative.toString())

      const response = await fetch(`/api/gallery-management/${imageId}`, {
        method: "PATCH",
        body: formData,
      })

      if (response.ok) {
        await fetchImages()
      }
    } catch (error) {
      console.error("Error updating gallery image:", error)
    }
  }

  const deleteImage = async (imageId: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return

    try {
      const response = await fetch(`/api/gallery-management/${imageId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        await fetchImages()
      }
    } catch (error) {
      console.error("Error deleting gallery image:", error)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Gallery Management - {breedName}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading gallery images...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Gallery Management - {breedName}
          <span className="text-sm font-normal text-muted-foreground">({images.length} images)</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload Section */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
          <div className="text-center">
            <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium mb-2">Add New Images</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Upload multiple images for the {breedName} breed gallery
            </p>

            <div className="space-y-4">
              {/* Multiple file input */}
              <div>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => e.target.files && handleMultipleImageUpload(e.target.files)}
                  className="hidden"
                  id="multiple-upload"
                  disabled={uploading}
                />
                <Button
                  onClick={() => document.getElementById("multiple-upload")?.click()}
                  disabled={uploading}
                  className="mr-2"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Select Multiple Images
                </Button>

                <span className="text-sm text-muted-foreground">or</span>
              </div>

              {/* Single upload with cropping */}
              <SupabaseImageUploader
                onImageSelect={handleImageUpload}
                folder={`breed-gallery/${breedId}`}
                disabled={uploading}
              />
            </div>

            {uploading && (
              <div className="mt-4">
                <Progress value={uploadProgress} className="w-full" />
                <p className="text-sm text-muted-foreground mt-2">Uploading images... {Math.round(uploadProgress)}%</p>
              </div>
            )}
          </div>
        </div>

        {stagedImages.length > 0 && (
          <div className="border border-blue-200 bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-blue-900">Staged Images ({stagedImages.length})</h3>
              <div className="space-x-2">
                <Button onClick={saveAllStagedImages} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Saving..." : "Save All to Gallery"}
                </Button>
                <Button variant="outline" onClick={() => setStagedImages([])} disabled={saving}>
                  Clear All
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stagedImages.map((stagedImage) => (
                <Card key={stagedImage.tempId} className="overflow-hidden border-blue-200">
                  <div className="relative aspect-square">
                    <img
                      src={stagedImage.imageUrl || "/placeholder.svg"}
                      alt="Staged image"
                      className="w-full h-full object-cover"
                    />
                    {stagedImage.isRepresentative && (
                      <div className="absolute top-2 right-2 bg-yellow-500 text-white p-1 rounded-full">
                        <Star className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-3 space-y-3">
                    <div>
                      <Label htmlFor={`staged-caption-${stagedImage.tempId}`} className="text-xs">
                        Caption
                      </Label>
                      <Textarea
                        id={`staged-caption-${stagedImage.tempId}`}
                        value={stagedImage.caption}
                        onChange={(e) => updateStagedImage(stagedImage.tempId, { caption: e.target.value })}
                        placeholder="Add a caption..."
                        className="mt-1 text-sm"
                        rows={2}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id={`staged-representative-${stagedImage.tempId}`}
                          checked={stagedImage.isRepresentative}
                          onCheckedChange={(checked) =>
                            updateStagedImage(stagedImage.tempId, { isRepresentative: checked })
                          }
                        />
                        <Label htmlFor={`staged-representative-${stagedImage.tempId}`} className="text-xs">
                          Representative
                        </Label>
                      </div>

                      <Button variant="destructive" size="sm" onClick={() => removeStagedImage(stagedImage.tempId)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Existing Images Grid */}
        {images.length > 0 ? (
          <div>
            <h3 className="text-lg font-medium mb-4">Current Gallery Images</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {images.map((image) => (
                <Card key={image.id} className="overflow-hidden">
                  <div className="relative aspect-square">
                    <img
                      src={image.image_url || "/placeholder.svg"}
                      alt={image.caption || "Gallery image"}
                      className="w-full h-full object-cover"
                    />
                    {image.is_representative && (
                      <div className="absolute top-2 right-2 bg-yellow-500 text-white p-1 rounded-full">
                        <Star className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4 space-y-4">
                    <div>
                      <Label htmlFor={`caption-${image.id}`}>Caption</Label>
                      <Textarea
                        id={`caption-${image.id}`}
                        value={image.caption || ""}
                        onChange={(e) => updateImage(image.id, { caption: e.target.value })}
                        placeholder="Add a caption..."
                        className="mt-1"
                        rows={2}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id={`representative-${image.id}`}
                          checked={image.is_representative}
                          onCheckedChange={(checked) => updateImage(image.id, { is_representative: checked })}
                        />
                        <Label htmlFor={`representative-${image.id}`} className="text-sm">
                          Gallery Representative
                        </Label>
                      </div>

                      <Button variant="destructive" size="sm" onClick={() => deleteImage(image.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No images uploaded yet. Add some images to get started!
          </div>
        )}
      </CardContent>
    </Card>
  )
}
