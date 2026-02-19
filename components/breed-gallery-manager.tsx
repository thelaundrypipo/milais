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
          {breedName} Gallery
          <span className="text-sm font-normal text-muted-foreground ml-2">({images.length} images)</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Upload Section */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50/50">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-white p-3 rounded-full shadow-sm">
                <Upload className="h-6 w-6 text-gray-400" />
              </div>
            </div>
            <h3 className="text-lg font-medium mb-2">Add New Images</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Upload multiple images to the {breedName} gallery
            </p>

            <div className="space-y-4 max-w-md mx-auto">
              <div className="flex flex-col gap-3">
                <Button
                  onClick={() => document.getElementById("multiple-upload")?.click()}
                  disabled={uploading}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Select Images
                </Button>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => e.target.files && handleMultipleImageUpload(e.target.files)}
                  className="hidden"
                  id="multiple-upload"
                  disabled={uploading}
                />
                
                <div className="text-center text-xs text-muted-foreground my-1">- OR -</div>

                {/* Single upload component wrapper */}
                <div className="mx-auto w-full">
                  <SupabaseImageUploader
                    onImageSelect={handleImageUpload}
                    folder={`breed-gallery/${breedId}`}
                    disabled={uploading}
                    label="Upload & Crop Single Image"
                  />
                </div>
              </div>
            </div>

            {uploading && (
              <div className="mt-6 max-w-md mx-auto">
                <Progress value={uploadProgress} className="w-full h-2" />
                <p className="text-xs text-muted-foreground mt-2 text-center">Uploading... {Math.round(uploadProgress)}%</p>
              </div>
            )}
          </div>
        </div>

        {stagedImages.length > 0 && (
          <div className="border border-blue-200 bg-blue-50/50 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="text-lg font-medium text-blue-900">New Uploads ({stagedImages.length})</h3>
                <p className="text-sm text-blue-700">Review and save these images to your gallery.</p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button onClick={saveAllStagedImages} disabled={saving} className="bg-blue-600 hover:bg-blue-700 flex-1 sm:flex-none">
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Saving..." : "Save All"}
                </Button>
                <Button variant="outline" onClick={() => setStagedImages([])} disabled={saving} className="flex-1 sm:flex-none">
                  Discard
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {stagedImages.map((stagedImage) => (
                <div key={stagedImage.tempId} className="group bg-white rounded-lg overflow-hidden shadow-sm border border-blue-100">
                  <div className="relative aspect-[4/3]">
                    <img
                      src={stagedImage.imageUrl || "/placeholder.svg"}
                      alt="Staged image"
                      className="w-full h-full object-cover"
                    />
                    {stagedImage.isRepresentative && (
                      <div className="absolute top-2 right-2 bg-yellow-500 text-white p-1 rounded-full shadow-md">
                        <Star className="h-3 w-3 fill-current" />
                      </div>
                    )}
                    <button 
                      onClick={() => removeStagedImage(stagedImage.tempId)}
                      className="absolute top-2 left-2 bg-white/90 text-red-600 p-1.5 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="p-3 space-y-3">
                    <Textarea
                      value={stagedImage.caption}
                      onChange={(e) => updateStagedImage(stagedImage.tempId, { caption: e.target.value })}
                      placeholder="Add caption..."
                      className="text-xs min-h-[60px] resize-none"
                    />
                    <div className="flex items-center justify-between">
                      <Label htmlFor={`staged-rep-${stagedImage.tempId}`} className="text-xs text-gray-600 cursor-pointer">
                        Set as Main
                      </Label>
                      <Switch
                        id={`staged-rep-${stagedImage.tempId}`}
                        checked={stagedImage.isRepresentative}
                        onCheckedChange={(checked) =>
                          updateStagedImage(stagedImage.tempId, { isRepresentative: checked })
                        }
                        className="scale-75 origin-right"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Existing Images Grid */}
        {images.length > 0 ? (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((image) => (
                <div key={image.id} className="group bg-white rounded-lg overflow-hidden border shadow-sm hover:shadow-md transition-shadow">
                  <div className="relative aspect-[4/3]">
                    <img
                      src={image.image_url || "/placeholder.svg"}
                      alt={image.caption || "Gallery image"}
                      className="w-full h-full object-cover"
                    />
                    {image.is_representative && (
                      <div className="absolute top-2 right-2 bg-yellow-500 text-white p-1.5 rounded-full shadow-md z-10">
                        <Star className="h-3.5 w-3.5 fill-current" />
                      </div>
                    )}
                    
                    {/* Hover Overlay Actions */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                    
                    <button
                      onClick={() => deleteImage(image.id)}
                      className="absolute top-2 left-2 bg-white/90 text-red-600 p-1.5 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 z-10"
                      title="Delete Image"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  
                  <div className="p-3 space-y-3">
                    <Textarea
                      value={image.caption || ""}
                      onChange={(e) => updateImage(image.id, { caption: e.target.value })}
                      placeholder="Add caption..."
                      className="text-xs min-h-[2.5rem] resize-none border-gray-200 focus:border-blue-300"
                      rows={2}
                    />
                    
                    <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                      <Label htmlFor={`rep-${image.id}`} className="text-xs text-gray-500 font-normal cursor-pointer">
                        Main Image
                      </Label>
                      <Switch
                        id={`rep-${image.id}`}
                        checked={image.is_representative}
                        onCheckedChange={(checked) => updateImage(image.id, { is_representative: checked })}
                        className="scale-75 origin-right"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          !loading && stagedImages.length === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed">
              <div className="mx-auto bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <ImageIcon className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">Gallery is Empty</h3>
              <p className="text-gray-500 mt-1">Upload images above to get started.</p>
            </div>
          )
        )}
      </CardContent>
    </Card>
  )
}
