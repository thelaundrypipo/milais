"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useChickBreeds } from "@/hooks/use-chick-breeds"
import { deleteChickBreed } from "@/lib/actions/chick-breeds"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import Image from "next/image"
import { Edit, Plus, Trash2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Package } from "lucide-react" // Import Package component

function CatalogueLoading() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index}>
            <Skeleton className="h-48 w-full" />
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-5 w-12" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-9 flex-1" />
                <Skeleton className="h-9 w-9" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default function CataloguePage() {
  const { chickBreeds, isLoading, isError, mutate } = useChickBreeds()
  const { toast } = useToast()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id)
      await deleteChickBreed(id)
      await mutate() // Revalidate the data
      toast({
        title: "Success",
        description: "Breed deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete breed",
        variant: "destructive",
      })
    } finally {
      setDeletingId(null)
    }
  }

  if (isLoading) {
    return <CatalogueLoading />
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600">Error Loading Catalogue</h2>
          <p className="text-gray-600">There was an error loading the catalogue. Please try again.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-black">Catalogue Management</h2>
          <p className="text-muted-foreground">Manage your chick breeds and their information.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/catalogue/new">
            <Plus className="mr-2 h-4 w-4" />
            Add New Breed
          </Link>
        </Button>
      </div>

      {!chickBreeds || chickBreeds.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No breeds found</h3>
            <p className="text-muted-foreground text-center mb-4">
              Get started by adding your first chick breed to the catalogue.
            </p>
            <Button asChild>
              <Link href="/dashboard/catalogue/new">
                <Plus className="mr-2 h-4 w-4" />
                Add New Breed
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {chickBreeds.map((breed) => (
            <Card key={breed.id} className="overflow-hidden">
              <div className="relative w-full aspect-square bg-muted/40">
                <Image
                  src={
                    breed.image ||
                    "/placeholder.svg?height=1080&width=1080&query=placeholder%20image%20for%20breed%20card" ||
                    "/placeholder.svg" ||
                    "/placeholder.svg"
                  }
                  alt={`${breed.name} image`}
                  fill
                  className="object-cover p-2"
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                />
              </div>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">{breed.name}</CardTitle>
                  <Badge variant="secondary">{breed.price}</Badge>
                </div>
                <CardDescription className="line-clamp-2">{breed.short_description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button asChild variant="outline" className="flex-1 bg-transparent">
                    <Link href={`/dashboard/catalogue/${breed.id}/edit`}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Link>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="icon" disabled={deletingId === breed.id}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the <strong>{breed.name}</strong>{" "}
                          breed from your catalogue.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(breed.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
