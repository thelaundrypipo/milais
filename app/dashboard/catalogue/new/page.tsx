"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { createChickBreed } from "@/lib/actions/chick-breeds"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { KeyValueEditor } from "@/components/key-value-editor"
import { BreedImageSelector } from "@/components/breed-image-selector"

export default function NewBreedPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imageUrl, setImageUrl] = useState("")
  const [tempBreedId] = useState(() => crypto.randomUUID())

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true)

    try {
      if (imageUrl) {
        formData.set("image", imageUrl)
      }

      const result = await createChickBreed(formData)

      if (result.success) {
        toast({
          title: "Success",
          description: "Breed created successfully",
        })
        router.push("/dashboard/catalogue")
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to create breed",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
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
          <h2 className="text-3xl font-bold tracking-tight text-black">Add New Breed</h2>
          <p className="text-muted-foreground">Create a new chick breed entry for your catalogue.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Breed Information</CardTitle>
          <CardDescription>Fill in the details for the new chick breed.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Breed Name *</Label>
                <Input id="name" name="name" placeholder="e.g., Rhode Island Red" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price *</Label>
                <Input id="price" name="price" placeholder="e.g., $3.50" required />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Primary Image</Label>
              <BreedImageSelector
                breedId={tempBreedId}
                value={imageUrl}
                onChange={(url) => setImageUrl(url)}
                label="Primary Image"
                helperText="Upload a new image for this breed."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="short_description">Short Description</Label>
              <Input id="short_description" name="short_description" placeholder="Brief description of the breed" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="long_description">Long Description</Label>
              <Textarea
                id="long_description"
                name="long_description"
                placeholder="Detailed description of the breed"
                rows={4}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <KeyValueEditor
                name="breed_info"
                label="Breed Information"
                description="Add breed details as label/value pairs."
                keyPlaceholder="Label (e.g., Origin)"
                valuePlaceholder="Value (e.g., United States)"
              />
              <KeyValueEditor
                name="care_info"
                label="Care Information"
                description="Add care tips as label/value pairs."
                keyPlaceholder="Label (e.g., Feeding)"
                valuePlaceholder="Value (e.g., High-quality feed)"
              />
              <KeyValueEditor
                name="environment_info"
                label="Environment Information"
                description="Add environment requirements as label/value pairs."
                keyPlaceholder="Label (e.g., Climate)"
                valuePlaceholder="Value (e.g., Cold hardy)"
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Breed"}
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/catalogue">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
