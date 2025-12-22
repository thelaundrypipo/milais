"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar, Plus, Edit, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useChickBreeds } from "@/hooks/use-chick-breeds"

interface PurchaseRecord {
  id: string
  breed_id: string
  breed_name: string
  purchase_date: string
  chick_age_days: number
  quantity_sold: number
  price_per_chick: number
  total_amount: number
  customer_info?: string
  created_at: string
}

export function PurchaseTracker() {
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const { chickBreeds } = useChickBreeds()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    breed_id: "",
    purchase_date: new Date().toISOString().split("T")[0],
    chick_age_days: 1,
    quantity_sold: 0,
    price_per_chick: 0,
    customer_info: "",
  })

  useEffect(() => {
    fetchPurchases()
  }, [])

  const fetchPurchases = async () => {
    try {
      const response = await fetch("/api/stock/purchases")
      if (response.ok) {
        const data = await response.json()
        setPurchases(data.purchases || [])
      }
    } catch (error) {
      console.error("Error fetching purchases:", error)
      toast({
        title: "Error",
        description: "Failed to load purchase records",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const url = editingId ? `/api/stock/purchases/${editingId}` : "/api/stock/purchases"
      const method = editingId ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          total_amount: formData.quantity_sold * formData.price_per_chick,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: `Purchase record ${editingId ? "updated" : "added"} successfully`,
        })
        resetForm()
        fetchPurchases()
      } else {
        throw new Error("Failed to save purchase record")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save purchase record",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEdit = (purchase: PurchaseRecord) => {
    setFormData({
      breed_id: purchase.breed_id,
      purchase_date: purchase.purchase_date,
      chick_age_days: purchase.chick_age_days,
      quantity_sold: purchase.quantity_sold,
      price_per_chick: purchase.price_per_chick,
      customer_info: purchase.customer_info || "",
    })
    setEditingId(purchase.id)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this purchase record?")) return

    try {
      const response = await fetch(`/api/stock/purchases/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Purchase record deleted successfully",
        })
        fetchPurchases()
      } else {
        throw new Error("Failed to delete purchase record")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete purchase record",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setFormData({
      breed_id: "",
      purchase_date: new Date().toISOString().split("T")[0],
      chick_age_days: 1,
      quantity_sold: 0,
      price_per_chick: 0,
      customer_info: "",
    })
    setEditingId(null)
    setShowForm(false)
  }

  const getDayBadgeColor = (days: number) => {
    if (days === 1) return "bg-green-500"
    if (days <= 3) return "bg-yellow-500"
    if (days <= 5) return "bg-orange-500"
    return "bg-red-500"
  }

  const getTotalsByDay = () => {
    const totals: Record<number, { quantity: number; amount: number }> = {}
    purchases.forEach((purchase) => {
      if (!totals[purchase.chick_age_days]) {
        totals[purchase.chick_age_days] = { quantity: 0, amount: 0 }
      }
      totals[purchase.chick_age_days].quantity += purchase.quantity_sold
      totals[purchase.chick_age_days].amount += purchase.total_amount
    })
    return totals
  }

  const totalsByDay = getTotalsByDay()

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Purchase Tracking</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-muted-foreground">Loading purchase records...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7].map((day) => (
          <Card key={day}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Day {day}</p>
                  <p className="text-2xl font-bold">{totalsByDay[day]?.quantity || 0}</p>
                  <p className="text-xs text-muted-foreground">${(totalsByDay[day]?.amount || 0).toFixed(2)}</p>
                </div>
                <Badge className={`${getDayBadgeColor(day)} text-white`}>{day === 1 ? "Fresh" : `${day}d old`}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Purchase Tracking Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Purchase Tracking
            </CardTitle>
            <Button onClick={() => setShowForm(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Purchase
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Add/Edit Form */}
          {showForm && (
            <Card className="mb-6 border-dashed">
              <CardHeader>
                <CardTitle className="text-lg">{editingId ? "Edit Purchase Record" : "Add New Purchase"}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="breed_id">Breed *</Label>
                      <Select
                        value={formData.breed_id}
                        onValueChange={(value) => setFormData({ ...formData, breed_id: value })}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select breed" />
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

                    <div>
                      <Label htmlFor="purchase_date">Purchase Date *</Label>
                      <Input
                        id="purchase_date"
                        type="date"
                        value={formData.purchase_date}
                        onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="chick_age_days">Chick Age (Days) *</Label>
                      <Select
                        value={formData.chick_age_days.toString()}
                        onValueChange={(value) => setFormData({ ...formData, chick_age_days: Number.parseInt(value) })}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                            <SelectItem key={day} value={day.toString()}>
                              Day {day} {day === 1 ? "(Fresh)" : `(${day}d old)`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="quantity_sold">Quantity Sold *</Label>
                      <Input
                        id="quantity_sold"
                        type="number"
                        min="1"
                        value={formData.quantity_sold}
                        onChange={(e) =>
                          setFormData({ ...formData, quantity_sold: Number.parseInt(e.target.value) || 0 })
                        }
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="price_per_chick">Price per Chick ($) *</Label>
                      <Input
                        id="price_per_chick"
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.price_per_chick}
                        onChange={(e) =>
                          setFormData({ ...formData, price_per_chick: Number.parseFloat(e.target.value) || 0 })
                        }
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="customer_info">Customer Info</Label>
                      <Input
                        id="customer_info"
                        value={formData.customer_info}
                        onChange={(e) => setFormData({ ...formData, customer_info: e.target.value })}
                        placeholder="Customer name or details"
                      />
                    </div>
                  </div>

                  {formData.quantity_sold > 0 && formData.price_per_chick > 0 && (
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm font-medium">
                        Total Amount: ${(formData.quantity_sold * formData.price_per_chick).toFixed(2)}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? "Saving..." : editingId ? "Update Purchase" : "Add Purchase"}
                    </Button>
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Purchase Records Table */}
          <div className="space-y-4">
            {purchases.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No purchase records found</p>
                <p className="text-sm">Add your first purchase record to get started</p>
              </div>
            ) : (
              <div className="space-y-2">
                {purchases
                  .sort((a, b) => new Date(b.purchase_date).getTime() - new Date(a.purchase_date).getTime())
                  .map((purchase) => (
                    <Card key={purchase.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Badge className={`${getDayBadgeColor(purchase.chick_age_days)} text-white`}>
                            Day {purchase.chick_age_days}
                          </Badge>
                          <div>
                            <p className="font-medium">{purchase.breed_name}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(purchase.purchase_date).toLocaleDateString()} • {purchase.quantity_sold} chicks
                              • ${purchase.price_per_chick}/each
                            </p>
                            {purchase.customer_info && (
                              <p className="text-xs text-muted-foreground">Customer: {purchase.customer_info}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <p className="font-bold text-lg">${purchase.total_amount.toFixed(2)}</p>
                            <p className="text-xs text-muted-foreground">Total</p>
                          </div>
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(purchase)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(purchase.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
