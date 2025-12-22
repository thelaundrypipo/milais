"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, Download, FileText, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface CatalogueFile {
  id: string
  filename: string
  url: string
  uploadedAt: string
  fileSize: number
}

export default function CatalogueManagerPage() {
  const [catalogueFiles, setCatalogueFiles] = useState<CatalogueFile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchCatalogueFiles()
  }, [])

  const fetchCatalogueFiles = async () => {
    try {
      const response = await fetch("/api/catalogue-files")
      if (response.ok) {
        const files = await response.json()
        setCatalogueFiles(files)
      }
    } catch (error) {
      console.error("Error fetching catalogue files:", error)
      toast({
        title: "Error",
        description: "Failed to load catalogue files",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.type !== "application/pdf") {
      toast({
        title: "Invalid File Type",
        description: "Please upload a PDF file only",
        variant: "destructive",
      })
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      // 10MB limit
      toast({
        title: "File Too Large",
        description: "Please upload a file smaller than 10MB",
        variant: "destructive",
      })
      return
    }

    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)

    try {
      const response = await fetch("/api/catalogue-files", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        const newFile = await response.json()
        setCatalogueFiles((prev) => [newFile, ...prev])
        toast({
          title: "Success",
          description: "Catalogue uploaded successfully",
        })
        // Reset the input
        event.target.value = ""
      } else {
        throw new Error("Upload failed")
      }
    } catch (error) {
      console.error("Error uploading file:", error)
      toast({
        title: "Upload Failed",
        description: "Failed to upload catalogue file",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async (fileId: string) => {
    if (!confirm("Are you sure you want to delete this catalogue file?")) return

    try {
      const response = await fetch(`/api/catalogue-files/${fileId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setCatalogueFiles((prev) => prev.filter((file) => file.id !== fileId))
        toast({
          title: "Success",
          description: "Catalogue file deleted successfully",
        })
      } else {
        throw new Error("Delete failed")
      }
    } catch (error) {
      console.error("Error deleting file:", error)
      toast({
        title: "Delete Failed",
        description: "Failed to delete catalogue file",
        variant: "destructive",
      })
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Catalogue Manager</h1>
        <p className="text-gray-600 mt-2">Upload and manage your poultry catalogue PDF files</p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload New Catalogue
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="catalogue-upload">Select PDF File</Label>
              <Input
                id="catalogue-upload"
                type="file"
                accept=".pdf"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="mt-1"
              />
              <p className="text-sm text-gray-500 mt-1">
                Upload a PDF file (max 10MB). This will be available for download on your website.
              </p>
            </div>
            {isUploading && (
              <div className="flex items-center gap-2 text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span>Uploading...</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Files List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Uploaded Catalogues
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : catalogueFiles.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No catalogue files uploaded yet</p>
              <p className="text-sm">Upload your first catalogue PDF above</p>
            </div>
          ) : (
            <div className="space-y-4">
              {catalogueFiles.map((file) => (
                <div key={file.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-red-600" />
                    <div>
                      <h3 className="font-medium">{file.filename}</h3>
                      <p className="text-sm text-gray-500">
                        {formatFileSize(file.fileSize)} • Uploaded {new Date(file.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={file.url} target="_blank" rel="noopener noreferrer">
                        <Download className="h-4 w-4 mr-1" />
                        Preview
                      </a>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(file.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {catalogueFiles.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <Download className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-blue-900">Active Catalogue</h3>
                <p className="text-sm text-blue-700 mt-1">
                  The most recently uploaded catalogue will be available for download on your website homepage and
                  catalogue page.
                </p>
                <p className="text-sm text-blue-600 mt-2 font-medium">
                  Current active file: {catalogueFiles[0]?.filename}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
