"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Edit, Calendar, Package } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Order {
  id: string
  customer_name: string
  customer_phone?: string
  customer_email?: string
  order_details: string
  breed_name?: string
  quantity: number
  chick_age_days: number
  unit_price: number
  total_amount: number
  order_date: string
  status: "pending" | "completed"
  notes?: string
}

interface Breed {
  id: string
  name: string
  price: string
}

export function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([])
  const [breeds, setBreeds] = useState<Breed[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState<Order | null>(null)
  const { toast } = useToast()

  // Form state
  const [formData, setFormData] = useState({
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    order_details: "",
    breed_id: "",
    quantity: 0, // Changed default to 0 for better UX
    chick_age_days: 1,
    unit_price: 0, // Changed default to 0 for better UX
    order_date: new Date().toISOString().split("T")[0],
    status: "pending" as "pending" | "completed",
    notes: "",
  })

  useEffect(() => {
    fetchOrders()
    fetchBreeds()
  }, [])

  const fetchOrders = async () => {
    try {
      const response = await fetch("/api/orders")
      if (response.ok) {
        const data = await response.json()
        setOrders(data.orders || [])
      }
    } catch (error) {
      console.error("Error fetching orders:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchBreeds = async () => {
    try {
      const response = await fetch("/api/chick-breeds")
      if (response.ok) {
        const data = await response.json()
        setBreeds(data.breeds || [])
      }
    } catch (error) {
      console.error("Error fetching breeds:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const total_amount = formData.quantity * formData.unit_price
      const orderData = { ...formData, total_amount }

      const response = await fetch("/api/orders", {
        method: editingOrder ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingOrder ? { ...orderData, id: editingOrder.id } : orderData),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: `Order ${editingOrder ? "updated" : "created"} successfully`,
        })
        setIsDialogOpen(false)
        resetForm()
        fetchOrders()
      } else {
        throw new Error("Failed to save order")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save order",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (order: Order) => {
    setEditingOrder(order)
    setFormData({
      customer_name: order.customer_name,
      customer_phone: order.customer_phone || "",
      customer_email: order.customer_email || "",
      order_details: order.order_details,
      breed_id: "", // We'd need to map this from breed_name
      quantity: order.quantity,
      chick_age_days: order.chick_age_days,
      unit_price: order.unit_price,
      order_date: order.order_date,
      status: order.status,
      notes: order.notes || "",
    })
    setIsDialogOpen(true)
  }

  const handleStatusChange = async (orderId: string, newStatus: "pending" | "completed") => {
    try {
      const response = await fetch("/api/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: `Order status updated to ${newStatus}`,
        })
        fetchOrders()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    setFormData({
      customer_name: "",
      customer_phone: "",
      customer_email: "",
      order_details: "",
      breed_id: "",
      quantity: 0,
      chick_age_days: 1,
      unit_price: 0,
      order_date: new Date().toISOString().split("T")[0],
      status: "pending",
      notes: "",
    })
    setEditingOrder(null)
  }

  const handleBreedChange = (breedId: string) => {
    const selectedBreed = breeds.find((breed) => breed.id === breedId)
    if (selectedBreed) {
      const basePrice = Number.parseFloat(selectedBreed.price.replace(/[^0-9.]/g, "")) || 0
      setFormData({
        ...formData,
        breed_id: breedId,
        unit_price: basePrice,
        order_details: `${selectedBreed.name} chicks - Day ${formData.chick_age_days}`,
      })
    }
  }

  const handleChickAgeChange = (age: number) => {
    const selectedBreed = breeds.find((breed) => breed.id === formData.breed_id)
    const breedName = selectedBreed ? selectedBreed.name : "Selected breed"
    setFormData({
      ...formData,
      chick_age_days: age,
      order_details: formData.breed_id ? `${breedName} chicks - Day ${age}` : formData.order_details,
    })
  }

  const pendingOrders = orders.filter((order) => order.status === "pending")
  const completedOrders = orders.filter((order) => order.status === "completed")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Order Management</h2>
          <p className="text-sm text-gray-600">Manage customer orders and track sales</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              New Order
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingOrder ? "Edit Order" : "Create New Order"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customer_name">Customer Name *</Label>
                  <Input
                    id="customer_name"
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="customer_phone">Phone</Label>
                  <Input
                    id="customer_phone"
                    value={formData.customer_phone}
                    onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="customer_email">Email</Label>
                <Input
                  id="customer_email"
                  type="email"
                  value={formData.customer_email}
                  onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="breed_id">Select Breed *</Label>
                <Select value={formData.breed_id} onValueChange={handleBreedChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a breed from catalogue" />
                  </SelectTrigger>
                  <SelectContent>
                    {breeds.map((breed) => (
                      <SelectItem key={breed.id} value={breed.id}>
                        {breed.name} - ${Number.parseFloat(breed.price.replace(/[^0-9.]/g, "") || "0").toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="order_details">Order Details *</Label>
                <Textarea
                  id="order_details"
                  value={formData.order_details}
                  onChange={(e) => setFormData({ ...formData, order_details: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="quantity">Quantity *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={formData.quantity === 0 ? "" : formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: Number.parseInt(e.target.value) || 0 })}
                    onFocus={(e) => e.target.select()}
                    placeholder="Enter quantity"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="chick_age_days">Chick Age (Days)</Label>
                  <Select
                    value={formData.chick_age_days.toString()}
                    onValueChange={(value) => handleChickAgeChange(Number.parseInt(value))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                        <SelectItem key={day} value={day.toString()}>
                          Day {day}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="unit_price">Unit Price *</Label>
                  <Input
                    id="unit_price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.unit_price === 0 ? "" : formData.unit_price}
                    onChange={(e) => setFormData({ ...formData, unit_price: Number.parseFloat(e.target.value) || 0 })}
                    onFocus={(e) => e.target.select()}
                    placeholder="$0.00"
                    required
                  />
                </div>
              </div>

              {formData.quantity > 0 && formData.unit_price > 0 && (
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total Amount:</span>
                    <span className="text-lg font-bold text-green-600">
                      ${(formData.quantity * formData.unit_price).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">{editingOrder ? "Update Order" : "Create Order"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">Pending Orders ({pendingOrders.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed Orders ({completedOrders.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingOrders.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Pending Orders</h3>
                <p className="text-gray-600 text-center mb-4">
                  No pending orders at the moment. Create a new order to get started.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pendingOrders.map((order) => (
                <Card key={order.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{order.customer_name}</h3>
                          <Badge variant="outline" className="text-orange-600 border-orange-200">
                            Pending
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{order.order_details}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            {new Date(order.order_date).toLocaleDateString()}
                          </span>
                          <span>Qty: {order.quantity}</span>
                          <span>Day {order.chick_age_days} chicks</span>
                          <span className="font-medium">${order.total_amount.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button size="sm" onClick={() => handleStatusChange(order.id, "completed")}>
                          Mark Complete
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(order)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedOrders.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Completed Orders</h3>
                <p className="text-gray-600 text-center mb-4">
                  Completed orders will appear here once you mark them as complete.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {completedOrders.map((order) => (
                <Card key={order.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{order.customer_name}</h3>
                          <Badge variant="outline" className="text-green-600 border-green-200">
                            Completed
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{order.order_details}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            {new Date(order.order_date).toLocaleDateString()}
                          </span>
                          <span>Qty: {order.quantity}</span>
                          <span>Day {order.chick_age_days} chicks</span>
                          <span className="font-medium">${order.total_amount.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button size="sm" variant="outline" onClick={() => handleStatusChange(order.id, "pending")}>
                          Mark Pending
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(order)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
