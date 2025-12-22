"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Package, Plus, Edit, Trash2, Calendar } from "lucide-react"
import { useChickBreeds } from "@/hooks/use-chick-breeds"

interface BreedStock {
  id: string
  breed_id: string
  breed_name: string
  month_year: string
  full_grown_available: number
  notes?: string
  created_at: string
  updated_at: string
}

export function BreedStockTracker() {
  const [stockEntries, setStockEntries] = useState<BreedStock[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<BreedStock | null>(null)
  const { chickBreeds } = useChickBreeds()
  const { toast } = useToast()

  // Form state
  const [formData, setFormData] = useState({
    breed_id: "",
    month_year: "",
    full_grown_available: "",
    notes: "",
  })

  useEffect(() => {
    fetchStockEntries()
  }, [])

  const fetchStockEntries = async () => {
    try {
      const response = await fetch("/api/stock/breed-stock")
      if (response.ok) {
        const data = await response.json()
        setStockEntries(data)
      }
    } catch (error) {
      console.error("Error fetching stock entries:", error)
      toast({
        title: "Error",
        description: "Failed to load stock entries",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.breed_id || !formData.month_year || !formData.full_grown_available) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    try {
      const url = editingEntry ? `/api/stock/breed-stock/${editingEntry.id}` : "/api/stock/breed-stock"
      const method = editingEntry ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          breed_id: formData.breed_id,
          month_year: formData.month_year,
          full_grown_available: Number.parseInt(formData.full_grown_available),
          notes: formData.notes,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: editingEntry ? "Stock entry updated successfully" : "Stock entry created successfully",
        })
        setIsDialogOpen(false)
        resetForm()
        fetchStockEntries()
      } else {
        throw new Error("Failed to save stock entry")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save stock entry",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (entry: BreedStock) => {
    setEditingEntry(entry)
    setFormData({
      breed_id: entry.breed_id,
      month_year: entry.month_year,
      full_grown_available: entry.full_grown_available.toString(),
      notes: entry.notes || "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this stock entry?")) return

    try {
      const response = await fetch(`/api/stock/breed-stock/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Stock entry deleted successfully",
        })
        fetchStockEntries()
      } else {
        throw new Error("Failed to delete stock entry")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete stock entry",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setFormData({
      breed_id: "",
      month_year: "",
      full_grown_available: "",
      notes: "",
    })
    setEditingEntry(null)
  }

  const formatMonthYear = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long" })
  }

  const getCurrentMonth = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, "0")
    return `${year}-${month}-01`
  }

  if (isLoading) {
    return (
      <Card className="border-gray-200/60">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading stock entries...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card className="border-gray-200/60">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">Breed Stock Management</CardTitle>
              <CardDescription>Track full-grown breed availability by month</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Stock Entry
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>{editingEntry ? "Edit Stock Entry" : "Add Stock Entry"}</DialogTitle>
                  <DialogDescription>
                    {editingEntry
                      ? "Update the stock information"
                      : "Add new breed stock information for a specific month"}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="breed_id">Breed *</Label>
                    <Select
                      value={formData.breed_id}
                      onValueChange={(value) => setFormData({ ...formData, breed_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a breed" />
                      </SelectTrigger>
                      <SelectContent>
                        {chickBreeds?.map((breed) => (
                          <SelectItem key={breed.id} value={breed.id}>
                            {breed.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="month_year">Month & Year *</Label>
                    <Input
                      id="month_year"
                      type="date"
                      value={formData.month_year || getCurrentMonth()}
                      onChange={(e) => setFormData({ ...formData, month_year: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="full_grown_available">Full-Grown Available *</Label>
                    <Input
                      id="full_grown_available"
                      type="number"
                      min="0"
                      value={formData.full_grown_available}
                      onChange={(e) => setFormData({ ...formData, full_grown_available: e.target.value })}
                      placeholder="Enter number of full-grown birds"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Optional notes about this stock entry"
                      rows={3}
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">{editingEntry ? "Update Entry" : "Add Entry"}</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {stockEntries.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium mb-2">No Stock Entries</p>
              <p className="text-sm mb-4">Start by adding your first breed stock entry</p>
            </div>
          ) : (
            <div className="space-y-4">
              {stockEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 bg-gray-50/50 rounded-lg border border-gray-200/60"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white rounded-lg border border-gray-200/60 flex items-center justify-center">
                      <Package className="h-6 w-6 text-gray-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{entry.breed_name}</h3>
                      <div className="flex items-center space-x-3 mt-1">
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <Calendar className="h-3 w-3" />
                          <span>{formatMonthYear(entry.month_year)}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {entry.full_grown_available} available
                        </Badge>
                      </div>
                      {entry.notes && <p className="text-sm text-gray-500 mt-1">{entry.notes}</p>}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(entry)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(entry.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
