"use client"

import type React from "react"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Cropper from "react-easy-crop"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ImageIcon, Loader2, Scissors, Trash2, UploadIcon } from "lucide-react"
import BucketImagePicker from "./bucket-image-picker"

// Utility to load image for canvas cropping with CORS-safe config
function createHTMLImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

async function getCroppedBlob(
  imageSrc: string,
  cropPixels: { x: number; y: number; width: number; height: number },
  fileType: string,
  rotation = 0,
): Promise<Blob> {
  const image = await createHTMLImage(imageSrc)
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas not supported")

  canvas.width = Math.round(cropPixels.width)
  canvas.height = Math.round(cropPixels.height)

  ctx.save()
  if (rotation) {
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.rotate((rotation * Math.PI) / 180)
    ctx.translate(-canvas.width / 2, -canvas.height / 2)
  }

  ctx.drawImage(
    image,
    Math.max(0, cropPixels.x),
    Math.max(0, cropPixels.y),
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    canvas.width,
    canvas.height,
  )

  ctx.restore()

  return await new Promise<Blob>((resolve) => {
    canvas.toBlob((blob) => resolve(blob as Blob), fileType || "image/png", 0.92)
  })
}

type Props = {
  name?: string
  bucket?: string
  folder?: string
  label?: string
  helperText?: string
  value?: string
  onChange?: (url: string) => void
  maxFileSizeMB?: number
  defaultAspect?: "1:1" | "4:3" | "16:9"
}

export function SupabaseImageUploaderComponent({
  name = "image_url",
  bucket = "chick-images",
  folder = "breeds",
  label = "Image",
  helperText = "Upload a JPG or PNG image.",
  value = "",
  onChange,
  maxFileSizeMB = 8,
  defaultAspect = "4:3", // default close to how cards are often displayed
}: Props) {
  const [tab, setTab] = useState<"upload" | "bucket">("upload")

  // Shared
  const [preview, setPreview] = useState<string>(value || "")
  const [error, setError] = useState<string>("")

  // Upload tab state
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  // Crop state
  const [crop, setCrop] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedPixels, setCroppedPixels] = useState<{ x: number; y: number; width: number; height: number } | null>(
    null,
  )
  const [aspect, setAspect] = useState(defaultAspect)
  const fileTypeRef = useRef<string>("image/png")
  const fileNameRef = useRef<string>("image.png")

  const aspectValue = useMemo(() => {
    const map: Record<string, number> = { "1:1": 1 / 1, "4:3": 4 / 3, "16:9": 16 / 9 }
    return map[aspect] || 4 / 3
  }, [aspect])

  useEffect(() => {
    // keep external value in sync
    if (value && !preview) setPreview(value)
  }, [value, preview])

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setError("")
      const f = e.target.files?.[0]
      if (!f) return
      if (!f.type.startsWith("image/")) {
        setError("Please select an image file.")
        return
      }
      const maxBytes = maxFileSizeMB * 1024 * 1024
      if (f.size > maxBytes) {
        setError(`File is too large. Max size is ${maxFileSizeMB}MB.`)
        return
      }
      setFile(f)
      fileTypeRef.current = f.type || "image/png"
      fileNameRef.current = f.name || "image.png"
      const localUrl = URL.createObjectURL(f)
      setPreview(localUrl)
      setZoom(1)
      setCrop({ x: 0, y: 0 })
      setCroppedPixels(null)
    },
    [maxFileSizeMB],
  )

  const onCropComplete = useCallback((_area: any, areaPixels: any) => {
    setCroppedPixels(areaPixels)
  }, [])

  const doUpload = useCallback(async () => {
    if (!file) {
      setError("Please select a file first.")
      return
    }
    setUploading(true)
    setError("")
    try {
      let blobToUpload: Blob = file
      let filename = fileNameRef.current

      if (croppedPixels && preview) {
        // Generate cropped blob
        blobToUpload = await getCroppedBlob(preview, croppedPixels, fileTypeRef.current)
        // tweak filename to indicate crop
        const dot = filename.lastIndexOf(".")
        filename = dot > -1 ? `${filename.slice(0, dot)}-cropped${filename.slice(dot)}` : `${filename}-cropped`
      }

      const form = new FormData()
      // Convert to File to preserve a meaningful filename in Storage
      const croppedFile = new File([blobToUpload], filename, { type: blobToUpload.type })
      form.append("file", croppedFile)
      form.append("bucket", bucket)
      form.append("folder", folder)

      const res = await fetch("/api/storage/upload", { method: "POST", body: form })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || `Upload failed with status ${res.status}`)
      }
      const data = (await res.json()) as { url: string }
      setPreview(data.url)
      onChange?.(data.url)
      const hidden = document.getElementById(`hidden-${name}`) as HTMLInputElement | null
      if (hidden) hidden.value = data.url
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }, [bucket, croppedPixels, file, folder, name, onChange, preview])

  const clearSelection = useCallback(() => {
    setFile(null)
    setPreview("")
    setCroppedPixels(null)
    setError("")
    onChange?.("")
    const hidden = document.getElementById(`hidden-${name}`) as HTMLInputElement | null
    if (hidden) hidden.value = ""
  }, [name, onChange])

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Card className="border-dashed">
        <CardContent className="p-4">
          <Tabs value={tab} onValueChange={(v) => setTab(v as "upload" | "bucket")}>
            <TabsList>
              <TabsTrigger value="upload">Upload & Edit</TabsTrigger>
              <TabsTrigger value="bucket">From Bucket</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="mt-4 space-y-4">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                <div className="w-full md:w-auto">
                  <Input type="file" accept="image/*" onChange={onFileChange} aria-label="Upload image" />
                  <p className="text-xs text-muted-foreground mt-1">{helperText}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button type="button" onClick={doUpload} disabled={!file || uploading}>
                    {uploading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <UploadIcon className="mr-2 h-4 w-4" />
                        Upload
                      </>
                    )}
                  </Button>
                  {(preview || file) && (
                    <Button type="button" variant="outline" onClick={clearSelection}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remove
                    </Button>
                  )}
                </div>
              </div>

              {/* Cropper UI shown when a local file is selected */}
              {file && preview && (
                <div className="grid gap-3">
                  <div className="relative h-64 w-full overflow-hidden rounded-md border">
                    <Cropper
                      image={preview}
                      crop={crop}
                      zoom={zoom}
                      aspect={aspectValue}
                      onCropChange={setCrop}
                      onZoomChange={setZoom}
                      onCropComplete={onCropComplete}
                      objectFit="contain"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Scissors className="h-4 w-4" />
                      <span className="text-sm">Aspect</span>
                      <Select value={aspect} onValueChange={(v) => setAspect(v as typeof aspect)}>
                        <SelectTrigger className="w-[110px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1:1">1:1 (Square)</SelectItem>
                          <SelectItem value="4:3">4:3 (Card)</SelectItem>
                          <SelectItem value="16:9">16:9 (Wide)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm">Zoom</span>
                      <div className="w-48">
                        <Slider value={[zoom]} min={1} max={3} step={0.01} onValueChange={(v) => setZoom(v[0] ?? 1)} />
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Tip: Choose the same aspect used by the live section to avoid unexpected cropping.
                  </p>
                </div>
              )}

              {/* Preview of current selection (uploaded or existing) */}
              {preview && !file && (
                <div className="mt-2">
                  <div className="flex items-center gap-4">
                    <img
                      src={preview || "/placeholder.svg?height=96&width=96&query=uploaded-image-preview"}
                      alt="Selected preview"
                      className="h-24 w-24 rounded-md object-cover border"
                    />
                    <div className="text-sm">
                      <p className="font-medium">Current image</p>
                      <p className="text-muted-foreground break-all">{preview}</p>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="bucket" className="mt-4">
              <BucketImagePicker
                bucket={bucket}
                prefix={folder}
                onSelect={(url) => {
                  setPreview(url)
                  setFile(null)
                  setCroppedPixels(null)
                  onChange?.(url)
                  const hidden = document.getElementById(`hidden-${name}`) as HTMLInputElement | null
                  if (hidden) hidden.value = url
                }}
                trigger={<Button variant="outline">Browse bucket images</Button>}
              />
              {preview ? (
                <div className="mt-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={preview || "/placeholder.svg?height=96&width=96&query=selected-bucket-image"}
                      alt="Selected from bucket"
                      className="h-24 w-24 rounded-md object-cover border"
                    />
                    <div className="text-sm">
                      <p className="font-medium">Selected image</p>
                      <p className="text-muted-foreground break-all">{preview}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 text-sm text-muted-foreground flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  No image selected
                </div>
              )}
            </TabsContent>
          </Tabs>

          {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
        </CardContent>
      </Card>
      <input id={`hidden-${name}`} type="hidden" name={name} defaultValue={value} />
    </div>
  )
}

export { SupabaseImageUploaderComponent as SupabaseImageUploader }

export default SupabaseImageUploaderComponent
