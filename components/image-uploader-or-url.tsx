"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type Props = {
  value?: string
  onChange: (url: string) => void
  label?: string
  helperText?: string
  className?: string
  // Optional storage targets for the upload API
  bucket?: string
  folder?: string
}

export default function ImageUploaderOrUrl({
  value = "",
  onChange,
  label = "Image",
  helperText = "Paste a URL or upload a JPG/PNG (max ~8MB).",
  className,
  bucket = "chick-images",
  folder = "breeds",
}: Props) {
  const [hasUploadApi, setHasUploadApi] = React.useState<boolean>(false)
  const [uploading, setUploading] = React.useState(false)
  const [file, setFile] = React.useState<File | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [localUrl, setLocalUrl] = React.useState<string>(value)

  React.useEffect(() => {
    let active = true
    ;(async () => {
      try {
        // Probe the server route; treat any 200-405 as "exists"
        const res = await fetch("/api/storage/upload", { method: "HEAD" })
        if (!active) return
        setHasUploadApi(res.ok || res.status === 405 || res.status === 404 ? true : false)
      } catch {
        if (!active) return
        setHasUploadApi(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  React.useEffect(() => {
    setLocalUrl(value || "")
  }, [value])

  async function handleUpload() {
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const form = new FormData()
      form.append("file", file)
      form.append("bucket", bucket)
      // Use date prefix to avoid collisions: breeds/yyyy-mm-dd
      const date = new Date()
      const datePrefix = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
        date.getDate(),
      ).padStart(2, "0")}`
      const pathPrefix = `${folder}/${datePrefix}`
      form.append("path", pathPrefix)

      const res = await fetch("/api/storage/upload", {
        method: "POST",
        body: form,
      })

      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || "Upload failed")
      }

      const json = await res.json().catch(() => ({}) as any)
      // Accept any of these common keys from the API
      const url: string = json.url || json.publicUrl || json.public_url || json.data?.publicUrl
      if (!url) {
        throw new Error("Upload succeeded but no URL was returned")
      }
      setLocalUrl(url)
      onChange(url)
    } catch (err: any) {
      setError(typeof err?.message === "string" ? err.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  return (
    <Card className={cn("border-dashed", className)}>
      <CardContent className="p-4 space-y-3">
        <div className="space-y-1">
          <Label>{label}</Label>
          <p className="text-xs text-muted-foreground">{helperText}</p>
        </div>

        {/* URL field (always available) */}
        <div className="flex items-center gap-2">
          <Input
            type="url"
            placeholder="https://example.com/image.jpg"
            value={localUrl}
            onChange={(e) => {
              setLocalUrl(e.target.value)
              onChange(e.target.value)
            }}
          />
        </div>

        {/* Optional upload section if API is available */}
        {hasUploadApi && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <Button type="button" disabled={!file || uploading} onClick={handleUpload}>
                {uploading ? "Uploading..." : "Upload"}
              </Button>
            </div>
            {error ? <p className="text-xs text-red-600">{error}</p> : null}
          </div>
        )}

        {/* Preview */}
        {localUrl ? (
          <div className="mt-2">
            <img
              src={localUrl || "/placeholder.svg"}
              alt="Selected image preview"
              className="h-48 w-full rounded-md object-contain bg-muted"
            />
          </div>
        ) : (
          <div className="h-24 w-full rounded-md bg-muted/40 grid place-items-center text-xs text-muted-foreground">
            No image selected
          </div>
        )}
      </CardContent>
    </Card>
  )
}
