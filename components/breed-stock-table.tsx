"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { useChickBreeds } from "@/hooks/use-chick-breeds"
import { Pencil, Save, X, Plus } from "lucide-react"

interface BreedStock {
  id: string
  breed_id: string
  breed_name: string
  month_year: string
  full_grown_available: number
  notes?: string
}

export function BreedStockTable() {
  const [stockData, setStockData] = useState<BreedStock[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValues, setEditValues] = useState<{ [key: string]: number }>({})
  const [loading, setLoading] = useState(true)
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  })

  const { chickBreeds } = useChickBreeds()
  const { toast } = useToast()

  const fetchStockData = async () => {
    try {
      const monthDate = `${currentMonth}-01`
      const response = await fetch(`/api/stock/breed-stock?month=${monthDate}`)
      if (response.ok) {
        const data = await response.json()
        setStockData(data)
      }
    } catch (error) {
      console.error("[v0] Error fetching stock data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStockData()
  }, [currentMonth])

  const handleEdit = (stockId: string, currentValue: number) => {
    setEditingId(stockId)
    setEditValues({ [stockId]: currentValue })
  }

  const handleSave = async (stockId: string, breedId: string) => {
    try {
      const newValue = editValues[stockId]
      const monthDate = `${currentMonth}-01`

      const response = await fetch("/api/stock/breed-stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          breed_id: breedId,
          month_year: monthDate,
          full_grown_available: newValue,
        }),
      })

      if (response.ok) {
        await fetchStockData()
        toast({ title: "Success", description: "Stock updated successfully" })
      } else {
        toast({ title: "Error", description: "Failed to update stock", variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Error", description: "An error occurred", variant: "destructive" })
    }

    setEditingId(null)
    setEditValues({})
  }

  const handleCancel = () => {
    setEditingId(null)
    setEditValues({})
  }

  const addMissingBreeds = () => {
    if (!chickBreeds) return

    const existingBreedIds = new Set(stockData.map((stock) => stock.breed_id))
    const missingBreeds = chickBreeds.filter((breed) => !existingBreedIds.has(breed.id))

    const newStockEntries: BreedStock[] = missingBreeds.map((breed) => ({
      id: `new-${breed.id}`,
      breed_id: breed.id,
      breed_name: breed.name,
      month_year: `${currentMonth}-01`,
      full_grown_available: 0,
    }))

    setStockData([...stockData, ...newStockEntries])
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Breed Stock Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading stock data...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Breed Stock Management</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Manage full-grown breed availability for{" "}
            {new Date(currentMonth + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Input
                type="month"
                value={currentMonth}
                onChange={(e) => setCurrentMonth(e.target.value)}
                className="w-40 pr-10"
              />
            </div>
          </div>
          <Button onClick={addMissingBreeds} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Breed to Stock
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 font-medium">Breed Name</th>
                <th className="text-left p-3 font-medium">Full-Grown Available</th>
                <th className="text-left p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stockData.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center py-8 text-muted-foreground">
                    No stock data for this month. Click "Add Breed to Stock" to get started.
                  </td>
                </tr>
              ) : (
                stockData.map((stock) => (
                  <tr key={stock.id} className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">{stock.breed_name}</td>
                    <td className="p-3">
                      {editingId === stock.id ? (
                        <Input
                          type="number"
                          min="0"
                          value={
                            editValues[stock.id] !== undefined
                              ? editValues[stock.id] === 0
                                ? ""
                                : editValues[stock.id].toString()
                              : ""
                          }
                          onChange={(e) =>
                            setEditValues({
                              ...editValues,
                              [stock.id]: e.target.value === "" ? 0 : Number.parseFloat(e.target.value) || 0,
                            })
                          }
                          onFocus={(e) => e.target.select()}
                          className="w-24"
                          autoFocus
                        />
                      ) : (
                        <span className="text-lg font-semibold">{stock.full_grown_available}</span>
                      )}
                    </td>
                    <td className="p-3">
                      {editingId === stock.id ? (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleSave(stock.id, stock.breed_id)}>
                            <Save className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={handleCancel}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(stock.id, stock.full_grown_available)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
