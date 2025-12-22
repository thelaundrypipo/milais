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
import { Egg, Plus, Edit, Trash2, Calendar, TrendingUp, TrendingDown } from "lucide-react"
import { useChickBreeds } from "@/hooks/use-chick-breeds"

interface EggHatchingRecord {
  id: string
  breed_id: string
  breed_name: string
  week_start_date: string
  eggs_hatched: number
  hatch_rate?: number
  notes?: string
  created_at: string
  updated_at: string
}

export function EggHatchingTracker() {
  const [hatchingRecords, setHatchingRecords] = useState<EggHatchingRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<EggHatchingRecord | null>(null)
  const { chickBreeds } = useChickBreeds()
  const { toast } = useToast()

  // Form state
  const [formData, setFormData] = useState({
    breed_id: "",
    week_start_date: "",
    eggs_hatched: "",
    hatch_rate: "",
    notes: "",
  })

  useEffect(() => {
    fetchHatchingRecords()
  }, [])

  const fetchHatchingRecords = async () => {
    try {
      const response = await fetch("/api/stock/egg-hatching")
      if (response.ok) {
        const data = await response.json()
        setHatchingRecords(data)
      }
    } catch (error) {
      console.error("Error fetching hatching records:", error)
      toast({
        title: "Error",
        description: "Failed to load hatching records",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.breed_id || !formData.week_start_date || !formData.eggs_hatched) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    try {
      const url = editingRecord ? `/api/stock/egg-hatching/${editingRecord.id}` : "/api/stock/egg-hatching"
      const method = editingRecord ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          breed_id: formData.breed_id,
          week_start_date: formData.week_start_date,
          eggs_hatched: Number.parseInt(formData.eggs_hatched),
          hatch_rate: formData.hatch_rate ? Number.parseFloat(formData.hatch_rate) : null,
          notes: formData.notes,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: editingRecord ? "Hatching record updated successfully" : "Hatching record created successfully",
        })
        setIsDialogOpen(false)
        resetForm()
        fetchHatchingRecords()
      } else {
        throw new Error("Failed to save hatching record")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save hatching record",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (record: EggHatchingRecord) => {
    setEditingRecord(record)
    setFormData({
      breed_id: record.breed_id,
      week_start_date: record.week_start_date,
      eggs_hatched: record.eggs_hatched.toString(),
      hatch_rate: record.hatch_rate?.toString() || "",
      notes: record.notes || "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this hatching record?")) return

    try {
      const response = await fetch(`/api/stock/egg-hatching/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Hatching record deleted successfully",
        })
        fetchHatchingRecords()
      } else {
        throw new Error("Failed to delete hatching record")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete hatching record",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setFormData({
      breed_id: "",
      week_start_date: "",
      eggs_hatched: "",
      hatch_rate: "",
      notes: "",
    })
    setEditingRecord(null)
  }

  const formatWeekDate = (dateString: string) => {
    const date = new Date(dateString)
    const endDate = new Date(date)
    endDate.setDate(date.getDate() + 6)

    return `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
  }

  const getCurrentWeekStart = () => {
    const now = new Date()
    const dayOfWeek = now.getDay()
    const monday = new Date(now)
    monday.setDate(now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1))
    return monday.toISOString().split("T")[0]
  }

  const getHatchRateColor = (rate?: number) => {
    if (!rate) return "text-gray-500"
    if (rate >= 85) return "text-green-600"
    if (rate >= 70) return "text-yellow-600"
    return "text-red-600"
  }

  const getHatchRateIcon = (rate?: number) => {
    if (!rate) return null
    if (rate >= 85) return <TrendingUp className="h-3 w-3 text-green-600" />
    if (rate >= 70) return <TrendingUp className="h-3 w-3 text-yellow-600" />
    return <TrendingDown className="h-3 w-3 text-red-600" />
  }

  if (isLoading) {
    return (
      <Card className="border-gray-200/60">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading hatching records...</p>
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
              <CardTitle className="text-lg font-semibold text-gray-900">Egg Hatching Records</CardTitle>
              <CardDescription>Track weekly egg hatching data and success rates</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Record Hatch
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>{editingRecord ? "Edit Hatching Record" : "Record New Hatch"}</DialogTitle>
                  <DialogDescription>
                    {editingRecord ? "Update the hatching information" : "Add new weekly egg hatching data"}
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
                    <Label htmlFor="week_start_date">Week Start Date (Monday) *</Label>
                    <Input
                      id="week_start_date"
                      type="date"
                      value={formData.week_start_date || getCurrentWeekStart()}
                      onChange={(e) => setFormData({ ...formData, week_start_date: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="eggs_hatched">Eggs Hatched *</Label>
                    <Input
                      id="eggs_hatched"
                      type="number"
                      min="0"
                      value={formData.eggs_hatched}
                      onChange={(e) => setFormData({ ...formData, eggs_hatched: e.target.value })}
                      placeholder="Number of eggs that hatched"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="hatch_rate">Hatch Rate (%)</Label>
                    <Input
                      id="hatch_rate"
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={formData.hatch_rate}
                      onChange={(e) => setFormData({ ...formData, hatch_rate: e.target.value })}
                      placeholder="e.g., 85.5"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Optional notes about this hatching batch"
                      rows={3}
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">{editingRecord ? "Update Record" : "Add Record"}</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {hatchingRecords.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Egg className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium mb-2">No Hatching Records</p>
              <p className="text-sm mb-4">Start by recording your first weekly hatch</p>
            </div>
          ) : (
            <div className="space-y-4">
              {hatchingRecords.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-4 bg-gray-50/50 rounded-lg border border-gray-200/60"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white rounded-lg border border-gray-200/60 flex items-center justify-center">
                      <Egg className="h-6 w-6 text-gray-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{record.breed_name}</h3>
                      <div className="flex items-center space-x-3 mt-1">
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <Calendar className="h-3 w-3" />
                          <span>{formatWeekDate(record.week_start_date)}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {record.eggs_hatched} hatched
                        </Badge>
                        {record.hatch_rate && (
                          <div
                            className={`flex items-center space-x-1 text-xs ${getHatchRateColor(record.hatch_rate)}`}
                          >
                            {getHatchRateIcon(record.hatch_rate)}
                            <span>{record.hatch_rate}% rate</span>
                          </div>
                        )}
                      </div>
                      {record.notes && <p className="text-sm text-gray-500 mt-1">{record.notes}</p>}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(record)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(record.id)}>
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
