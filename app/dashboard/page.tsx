"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import Link from "next/link"
import Image from "next/image"
import { Package, Plus, Users, BarChart3, Star, Bug, ImageIcon, CheckCircle, X } from "lucide-react"
import { useChickBreeds } from "@/hooks/use-chick-breeds"
import { toggleFeaturedBreed, initializeFeaturedBreeds, debugFeaturedBreeds } from "@/lib/actions/featured-breeds"
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from "@/components/ui/skeleton"

export default function DashboardPage() {
  const { chickBreeds, isLoading, isError, mutate } = useChickBreeds()
  const { toast } = useToast()
  const [updatingFeatured, setUpdatingFeatured] = useState<string | null>(null)
  const [initializing, setInitializing] = useState(false)
  const [debugging, setDebugging] = useState(false)
  const [showWelcome, setShowWelcome] = useState(true)

  // Calculate real statistics
  const totalBreeds = chickBreeds?.length || 0
  const featuredBreeds = chickBreeds?.filter((breed) => breed.is_featured) || []
  const averagePrice = chickBreeds?.length
    ? chickBreeds.reduce((sum, breed) => {
        const price = Number.parseFloat(breed.price.replace(/[^0-9.]/g, ""))
        return sum + (isNaN(price) ? 0 : price)
      }, 0) / chickBreeds.length
    : 0

  // Auto-initialize featured breeds if none exist and we have breeds
  useEffect(() => {
    if (!isLoading && !isError && totalBreeds > 0 && featuredBreeds.length === 0) {
      handleInitializeFeaturedBreeds()
    }
  }, [isLoading, isError, totalBreeds, featuredBreeds.length])

  const handleDebug = async () => {
    try {
      setDebugging(true)
      const result = await debugFeaturedBreeds()

      if (result.success) {
        toast({
          title: "Debug Info",
          description: `Featured: ${result.data?.featuredCount}, Total: ${result.data?.totalBreeds}`,
        })
      } else {
        toast({
          title: "Debug Error",
          description: result.error || "Failed to get debug info",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Debug Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setDebugging(false)
    }
  }

  const handleInitializeFeaturedBreeds = async () => {
    try {
      setInitializing(true)
      const result = await initializeFeaturedBreeds()

      if (result.success) {
        await mutate() // Refresh the data
        toast({
          title: "Featured Breeds Initialized",
          description: `Successfully initialized ${result.initialized} featured breeds`,
        })
      } else {
        toast({
          title: "Initialization Error",
          description: result.error || "Failed to initialize featured breeds",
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
      setInitializing(false)
    }
  }

  const handleToggleFeatured = async (breedId: string, currentlyFeatured: boolean) => {
    try {
      setUpdatingFeatured(breedId)
      const result = await toggleFeaturedBreed(breedId, !currentlyFeatured)

      if (result.success) {
        await mutate() // Refresh the data
        toast({
          title: "Success",
          description: `Breed ${!currentlyFeatured ? "added to" : "removed from"} featured breeds`,
        })
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update featured status",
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
      setUpdatingFeatured(null)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="border-gray-200/60">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-1" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Dashboard Overview</h2>
          <p className="text-gray-600 mt-1">Manage your poultry business from here.</p>
        </div>
        <Card className="border-gray-200/60">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-red-500 mb-4">
              <BarChart3 className="h-12 w-12" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Unable to load dashboard data</h3>
            <p className="text-gray-600 text-center mb-4">
              There was an error loading your catalogue data. Please try refreshing the page.
            </p>
            <Button onClick={() => window.location.reload()}>Refresh Page</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {showWelcome && (
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200/60">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-green-900">Welcome to your dashboard!</h3>
                  <p className="text-sm text-green-700 mt-1">
                    Your poultry business management system is ready - time to grow your brand and reach more customers.
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowWelcome(false)}
                className="text-green-600 hover:text-green-700 hover:bg-green-100"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-600 mt-1">Monitor and manage your poultry business performance.</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleDebug}
            disabled={debugging}
            variant="outline"
            size="sm"
            className="border-gray-200/60 bg-transparent"
          >
            <Bug className="h-4 w-4 mr-2" />
            {debugging ? "Debugging..." : "Debug"}
          </Button>
          <Button
            onClick={handleInitializeFeaturedBreeds}
            disabled={initializing}
            variant="outline"
            size="sm"
            className="border-gray-200/60 bg-transparent"
          >
            <Star className="h-4 w-4 mr-2" />
            {initializing ? "Initializing..." : "Initialize Featured"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-gray-200/60 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Total Breeds</CardTitle>
            <div className="p-2 bg-blue-50 rounded-lg">
              <Package className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-gray-900">{totalBreeds}</div>
            <p className="text-xs text-gray-500 mt-1">{totalBreeds === 0 ? "No breeds yet" : "Active in catalogue"}</p>
          </CardContent>
        </Card>

        <Card className="border-gray-200/60 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Featured Breeds</CardTitle>
            <div className="p-2 bg-yellow-50 rounded-lg">
              <Star className="h-4 w-4 text-yellow-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-gray-900">{featuredBreeds.length}</div>
            <p className="text-xs text-gray-500 mt-1">
              {featuredBreeds.length === 0 ? "None featured" : `${featuredBreeds.length}/3 featured`}
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-200/60 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Average Price</CardTitle>
            <div className="p-2 bg-green-50 rounded-lg">
              <BarChart3 className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-gray-900">
              {averagePrice > 0 ? `$${averagePrice.toFixed(2)}` : "$0.00"}
            </div>
            <p className="text-xs text-gray-500 mt-1">Per chick</p>
          </CardContent>
        </Card>

        <Card className="border-gray-200/60 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Catalogue Status</CardTitle>
            <div className="p-2 bg-purple-50 rounded-lg">
              <Users className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-semibold ${totalBreeds > 0 ? "text-green-600" : "text-gray-900"}`}>
              {totalBreeds > 0 ? "Active" : "Empty"}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {totalBreeds > 0 ? "Ready for customers" : "Add breeds to get started"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-gray-200/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">Quick Actions</CardTitle>
            <CardDescription className="text-gray-600">Common tasks you might want to perform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Button asChild className="h-24 flex-col gap-2 hover:bg-blue-700 bg-slate-600">
                <Link href="/dashboard/catalogue">
                  <Package className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium">Manage Catalogue</div>
                    <div className="text-xs opacity-90">{totalBreeds} breeds</div>
                  </div>
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-24 flex-col gap-2 border-gray-200/60 hover:bg-gray-50 bg-transparent"
              >
                <Link href="/dashboard/catalogue/new">
                  <Plus className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium">Add New Breed</div>
                    <div className="text-xs text-gray-500">Expand catalogue</div>
                  </div>
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-24 flex-col gap-2 border-gray-200/60 hover:bg-gray-50 bg-transparent"
              >
                <Link href="/dashboard/banner">
                  <ImageIcon className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium">Home Banner</div>
                    <div className="text-xs text-gray-500">Edit homepage banner</div>
                  </div>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200/60 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <Star className="h-5 w-5 text-yellow-500" />
              Featured Breeds
            </CardTitle>
            <CardDescription className="text-gray-600">
              {featuredBreeds.length > 0
                ? `${featuredBreeds.length}/3 breeds featured on homepage`
                : "No breeds featured on homepage"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {totalBreeds > 0 ? (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {chickBreeds.map((breed) => (
                  <div
                    key={breed.id}
                    className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200/60 bg-gray-50/30"
                  >
                    <div className="relative w-10 h-10 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={breed.image || "/placeholder.svg?height=40&width=40&text=No Image"}
                        alt={breed.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{breed.name}</p>
                      <p className="text-xs text-gray-500">{breed.price}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {breed.is_featured && (
                        <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800 border-yellow-200">
                          Featured
                        </Badge>
                      )}
                      <Switch
                        checked={breed.is_featured || false}
                        onCheckedChange={() => handleToggleFeatured(breed.id, breed.is_featured || false)}
                        disabled={updatingFeatured === breed.id || initializing}
                        className="data-[state=checked]:bg-yellow-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="p-3 bg-gray-100 rounded-full mb-3">
                  <Package className="h-6 w-6 text-gray-400" />
                </div>
                <p className="text-sm text-gray-600 mb-4">No breeds in your catalogue yet</p>
                <Button asChild size="sm">
                  <Link href="/dashboard/catalogue/new">
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Breed
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {totalBreeds === 0 && (
        <Card className="border-dashed border-gray-300 bg-gray-50/30">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="p-4 bg-blue-50 rounded-full mb-4">
              <Package className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Get Started with Your Catalogue</h3>
            <p className="text-gray-600 mb-6 max-w-md">
              Your catalogue is empty. Add your first chick breed to start building your poultry business presence.
            </p>
            <div className="flex gap-4">
              <Button asChild>
                <Link href="/dashboard/catalogue/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Breed
                </Link>
              </Button>
              <Button asChild variant="outline" className="border-gray-200/60 bg-transparent">
                <Link href="/catalogue">View Public Catalogue</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
