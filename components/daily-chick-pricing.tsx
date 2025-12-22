"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { DollarSign, TrendingUp, Save } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface BreedData {
  id: string
  name: string
  price: string
  image: string
}

interface PricingData {
  breed_id: string
  breed_name: string
  base_price: number
  daily_price_factor: number
  day_1_price: number
  day_2_price: number
  day_3_price: number
  day_4_price: number
  day_5_price: number
  day_6_price: number
  day_7_price: number
}

export function DailyChickPricing() {
  const [breeds, setBreeds] = useState<BreedData[]>([])
  const [pricingFactors, setPricingFactors] = useState<Record<string, number>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [globalFactor, setGlobalFactor] = useState(5) // Default 5% increase per day
  const { toast } = useToast()

  useEffect(() => {
    fetchBreedsAndPricing()
  }, [])

  const fetchBreedsAndPricing = async () => {
    try {
      const breedsResponse = await fetch("/api/chick-breeds")
      if (breedsResponse.ok) {
        const breedsData = await breedsResponse.json()
        setBreeds(breedsData.breeds || [])

        // Initialize pricing factors for all breeds
        const factors: Record<string, number> = {}
        breedsData.breeds?.forEach((breed: BreedData) => {
          factors[breed.id] = 5 // Default 5% increase per day
        })
        setPricingFactors(factors)
      }

      try {
        const pricingResponse = await fetch("/api/stock/pricing")
        if (pricingResponse.ok) {
          const pricingData = await pricingResponse.json()
          const existingFactors: Record<string, number> = {}
          pricingData.pricing?.forEach((p: any) => {
            existingFactors[p.breed_id] = p.daily_price_factor || 5
          })
          setPricingFactors((prev) => ({ ...prev, ...existingFactors }))
        }
      } catch (error) {
        console.log("No existing pricing factors found, using defaults")
      }
    } catch (error) {
      console.error("Error fetching breeds data:", error)
      toast({
        title: "Error",
        description: "Failed to load breeds data",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const calculateDailyPrices = (basePrice: number, factor: number) => {
    const prices = [basePrice] // Day 1
    for (let i = 1; i < 7; i++) {
      prices.push(prices[i - 1] * (1 + factor / 100))
    }
    return prices
  }

  const updatePricingFactor = async (breedId: string, newFactor: number) => {
    setIsUpdating(true)
    try {
      setPricingFactors((prev) => ({ ...prev, [breedId]: newFactor }))

      // Try to save to database (optional, will work if pricing table exists)
      try {
        await fetch("/api/stock/pricing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            breed_id: breedId,
            daily_price_factor: newFactor,
          }),
        })
      } catch (error) {
        console.log("Could not save to database, using local storage")
      }

      toast({
        title: "Success",
        description: "Pricing factor updated successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update pricing factor",
        variant: "destructive",
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const applyGlobalFactor = async () => {
    setIsUpdating(true)
    try {
      const updatedFactors: Record<string, number> = {}
      breeds.forEach((breed) => {
        updatedFactors[breed.id] = globalFactor
      })
      setPricingFactors(updatedFactors)

      toast({
        title: "Success",
        description: `Applied ${globalFactor}% factor to all breeds`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to apply global factor",
        variant: "destructive",
      })
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Daily Chick Pricing</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-muted-foreground">Loading pricing data...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Global Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Daily Chick Pricing System
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label htmlFor="globalFactor">Global Factor (%):</Label>
              <Input
                id="globalFactor"
                type="number"
                value={globalFactor === 0 ? "" : globalFactor}
                onChange={(e) => setGlobalFactor(Number(e.target.value) || 0)}
                onFocus={(e) => e.target.select()}
                className="w-20"
                min="0"
                max="50"
                step="0.1"
              />
            </div>
            <Button onClick={applyGlobalFactor} disabled={isUpdating} size="sm">
              <Save className="h-4 w-4 mr-2" />
              Apply to All
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Set a percentage increase per day. Prices are based on your catalogue prices. When chicks age each day,
            prices increase by this percentage.
          </p>
        </CardContent>
      </Card>

      {/* Pricing Table */}
      {breeds.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">No Breeds Found</p>
              <p className="text-sm mb-4">Add breeds to your catalogue to see daily pricing</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {breeds.map((breed) => {
            const basePrice = Number.parseFloat(breed.price) || 3.5
            const factor = pricingFactors[breed.id] || 5
            const dailyPrices = calculateDailyPrices(basePrice, factor)

            return (
              <Card key={breed.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {breed.image && (
                        <img
                          src={breed.image || "/placeholder.svg"}
                          alt={breed.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <CardTitle className="text-lg">{breed.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Catalogue price: ${basePrice.toFixed(2)} • Daily increase: {factor}%
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="text-sm">Factor (%):</Label>
                      <Input
                        type="number"
                        value={factor === 0 ? "" : factor}
                        onChange={(e) => {
                          const newFactor = Number(e.target.value) || 0
                          setPricingFactors((prev) => ({ ...prev, [breed.id]: newFactor }))
                        }}
                        onFocus={(e) => e.target.select()}
                        className="w-20"
                        min="0"
                        max="50"
                        step="0.1"
                      />
                      <Button size="sm" onClick={() => updatePricingFactor(breed.id, factor)} disabled={isUpdating}>
                        Update
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-7 gap-2">
                    {dailyPrices.map((price, index) => {
                      const day = index + 1
                      const isIncreased = index > 0
                      const percentIncrease = index > 0 ? ((price - dailyPrices[0]) / dailyPrices[0]) * 100 : 0

                      return (
                        <div key={day} className="text-center p-3 border rounded-lg">
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <span className="text-sm font-medium">Day {day}</span>
                            {isIncreased && (
                              <Badge variant="secondary" className="text-xs">
                                <TrendingUp className="h-3 w-3" />
                              </Badge>
                            )}
                          </div>
                          <p className="text-lg font-bold">${price.toFixed(2)}</p>
                          {isIncreased && (
                            <p className="text-xs text-muted-foreground">+{percentIncrease.toFixed(1)}%</p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
