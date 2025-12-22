"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, ImageIcon } from "lucide-react"
import Image from "next/image"

interface BannerManagerProps {
  currentBannerUrl?: string
  onBannerUpdate?: (url: string) => void
}

export function BannerManager({ currentBannerUrl, onBannerUpdate }: BannerManagerProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      setMessage(null)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setMessage(null)

    try {
      const formData = new FormData()
      formData.append("file", selectedFile)

      const response = await fetch("/api/banner", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (result.success) {
        setMessage("Banner updated successfully!")
        onBannerUpdate?.(result.url)
        setSelectedFile(null)
        setPreviewUrl(null)
      } else {
        setMessage("Failed to update banner: " + result.error)
      }
    } catch (error) {
      setMessage("Upload failed. Please try again.")
      console.error("Upload error:", error)
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemoveSelection = () => {
    setSelectedFile(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
    setMessage(null)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5" />
          Homepage Banner Management
        </CardTitle>
        <CardDescription>
          Update the hero section background image. Recommended dimensions: 1920x1080px (16:9 aspect ratio) for best
          results.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Banner Preview */}
        <div>
          <h3 className="text-sm font-medium mb-2">Current Banner</h3>
          <div className="relative w-full h-48 bg-gray-200 rounded-lg overflow-hidden">
            <Image
              src={currentBannerUrl || "/images/hero-background.jpeg"}
              alt="Current homepage banner"
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* File Upload */}
        <div>
          <h3 className="text-sm font-medium mb-2">Upload New Banner</h3>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <input type="file" accept="image/*" onChange={handleFileSelect} className="hidden" id="banner-upload" />
            <label htmlFor="banner-upload" className="cursor-pointer flex flex-col items-center space-y-2">
              <Upload className="h-8 w-8 text-gray-400" />
              <span className="text-sm text-gray-600">Click to select an image or drag and drop</span>
              <span className="text-xs text-gray-500">Recommended: 1920x1080px, JPG or PNG, max 5MB</span>
            </label>
          </div>
        </div>

        {/* Preview Selected Image */}
        {previewUrl && (
          <div>
            <h3 className="text-sm font-medium mb-2">Preview</h3>
            <div className="relative w-full h-48 bg-gray-200 rounded-lg overflow-hidden">
              <Image src={previewUrl || "/placeholder.svg"} alt="Banner preview" fill className="object-cover" />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
            className="bg-milais-orange hover:bg-milais-orange/90"
          >
            {isUploading ? "Uploading..." : "Update Banner"}
          </Button>
          {selectedFile && (
            <Button variant="outline" onClick={handleRemoveSelection} disabled={isUploading}>
              Cancel
            </Button>
          )}
        </div>

        {/* Status Message */}
        {message && (
          <div
            className={`text-sm p-3 rounded ${
              message.includes("successfully") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}
          >
            {message}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
