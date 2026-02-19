"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import { useChickBreedById } from "@/hooks/use-chick-breed-by-id"
import { updateChickBreed } from "@/lib/actions/chick-breeds"
import { KeyValueEditor } from "@/components/key-value-editor"
import { BreedImageSelector } from "@/components/breed-image-selector"
import { AvailabilityStatusManager } from "@/components/availability-status-manager"

function EditBreedLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-9 w-32" />
        <div>
          <Skeleton className="mb-2 h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-24 w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function EditBreedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { toast } = useToast()
  const { breed, isLoading, isError } = useChickBreedById(id)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imageUrl, setImageUrl] = useState("")

  useEffect(() => {
    if (breed?.image && !imageUrl) {
      setImageUrl(breed.image)
    }
  }, [breed?.image, imageUrl])

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true)
    try {
      // Required ID for update
      formData.set("id", id)

      // Image handling
      if (imageUrl) {
        formData.set("image", imageUrl)
      } else if (breed?.image) {
        formData.set("image", breed.image)
      }

      // breed_info, care_info, environment_info are provided by KeyValueEditor hidden inputs
      const result = await updateChickBreed(formData)

      if (result.success) {
        toast({ title: "Success", description: "Breed updated successfully" })
        router.push("/dashboard/catalogue")
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update breed",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error(error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) return <EditBreedLoading />

  if (isError || !breed) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600">Breed Not Found</h2>
          <p className="text-gray-600">The breed you're trying to edit doesn't exist.</p>
          <Button asChild className="mt-4">
            <Link href="/dashboard/catalogue">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Catalogue
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/catalogue">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Catalogue
          </Link>
        </Button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-black">Edit {breed.name}</h2>
          <p className="text-muted-foreground">Update the information for this chick breed.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Breed Information</CardTitle>
          <CardDescription>Upload the primary image and update the details for this breed.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Breed Name *</Label>
                <Input id="name" name="name" defaultValue={breed.name} placeholder="e.g., Rhode Island Red" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price *</Label>
                <Input id="price" name="price" defaultValue={breed.price} placeholder="e.g., $3.50" required />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Primary Image</Label>
              <BreedImageSelector
                breedId={id}
                value={imageUrl || breed.image || ""}
                onChange={(url) => setImageUrl(url)}
                label="Primary Image"
                helperText="Upload a new image or select from your breed gallery."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="short_description">Short Description</Label>
              <Input
                id="short_description"
                name="short_description"
                defaultValue={breed.short_description || ""}
                placeholder="Brief description of the breed"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="long_description">Long Description</Label>
              <Textarea
                id="long_description"
                name="long_description"
                defaultValue={breed.long_description || ""}
                placeholder="Detailed description of the breed"
                rows={4}
              />
            </div>

            {/* Simple editors that auto-generate JSON via hidden inputs */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <KeyValueEditor
                name="breed_info"
                label="Breed Information"
                description="Add simple label/value pairs (we'll handle the JSON for you)."
                initialData={(breed.breed_info as Record<string, string>) || null}
                keyPlaceholder="Label (e.g., Origin)"
                valuePlaceholder="Value (e.g., United States)"
              />
              <KeyValueEditor
                name="care_info"
                label="Care Information"
                description="Add care tips as label/value pairs."
                initialData={(breed.care_info as Record<string, string>) || null}
                keyPlaceholder="Label (e.g., Feeding)"
                valuePlaceholder="Value (e.g., High-quality feed)"
              />
              <KeyValueEditor
                name="environment_info"
                label="Environment Information"
                description="Add environment requirements as label/value pairs."
                initialData={(breed.environment_info as Record<string, string>) || null}
                keyPlaceholder="Label (e.g., Climate)"
                valuePlaceholder="Value (e.g., Cold hardy)"
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update Breed"}
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/catalogue">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <AvailabilityStatusManager
        breedId={id}
        currentStatus={breed.availability_status}
        currentDate={breed.available_date}
        currentDays={breed.days_until_ready}
        isAvailableSoon={breed.is_available_soon}
      />
    </div>
  )
}
