"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { Plus, Trash2, Save, FileText, User } from "lucide-react"
import { toast } from "sonner"

interface Customer {
  id: string
  name: string
  email?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  postal_code?: string
  country?: string
  tax_number?: string
}

interface ChickBreed {
  id: string
  name: string
  price: string
}

interface InvoiceItem {
  id: string
  breed_id?: string
  description: string
  quantity: number
  unit_price: number
  total_price: number
  chick_age_days?: number
}

interface InvoiceFormData {
  customer_id: string
  invoice_date: string
  due_date: string
  status: string
  notes: string
  terms: string
  tax_rate: number
}

const initialFormData: InvoiceFormData = {
  customer_id: "",
  invoice_date: new Date().toISOString().split("T")[0],
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 30 days from now
  status: "draft",
  notes: "",
  terms: "Payment due within 30 days. Late payments may incur additional charges.",
  tax_rate: 15.0, // Default VAT rate for South Africa
}

const initialItem: Omit<InvoiceItem, "id"> = {
  breed_id: "",
  description: "",
  quantity: 1,
  unit_price: 0,
  total_price: 0,
  chick_age_days: 1,
}

export function InvoiceCreator() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [breeds, setBreeds] = useState<ChickBreed[]>([])
  const [formData, setFormData] = useState<InvoiceFormData>(initialFormData)
  const [items, setItems] = useState<InvoiceItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [customersRes, breedsRes] = await Promise.all([fetch("/api/customers"), fetch("/api/chick-breeds")])

      if (customersRes.ok) {
        const customersData = await customersRes.json()
        setCustomers(customersData)
      }

      if (breedsRes.ok) {
        const breedsData = await breedsRes.json()
        setBreeds(breedsData.breeds || [])
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      toast.error("Failed to load data")
    } finally {
      setLoading(false)
    }
  }

  const addItem = () => {
    const newItem: InvoiceItem = {
      ...initialItem,
      id: Date.now().toString(),
    }
    setItems([...items, newItem])
  }

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value }

          // Auto-calculate total price when quantity or unit_price changes
          if (field === "quantity" || field === "unit_price") {
            updatedItem.total_price = updatedItem.quantity * updatedItem.unit_price
          }

          // Auto-fill description and price when breed is selected
          if (field === "breed_id" && value) {
            const breed = breeds.find((b) => b.id === value)
            if (breed) {
              updatedItem.description = `${breed.name} Chicks (Day ${updatedItem.chick_age_days || 1})`
              updatedItem.unit_price = Number.parseFloat(breed.price) || 0
              updatedItem.total_price = updatedItem.quantity * updatedItem.unit_price
            }
          }

          // Update description when chick age changes
          if (field === "chick_age_days" && updatedItem.breed_id) {
            const breed = breeds.find((b) => b.id === updatedItem.breed_id)
            if (breed) {
              updatedItem.description = `${breed.name} Chicks (Day ${value})`
            }
          }

          return updatedItem
        }
        return item
      }),
    )
  }

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id))
  }

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.total_price, 0)
    const taxAmount = subtotal * (formData.tax_rate / 100)
    const total = subtotal + taxAmount

    return { subtotal, taxAmount, total }
  }

  const handleCustomerChange = (customerId: string) => {
    setFormData({ ...formData, customer_id: customerId })
    const customer = customers.find((c) => c.id === customerId)
    setSelectedCustomer(customer || null)
  }

  const handleSubmit = async (status: "draft" | "sent") => {
    if (!formData.customer_id) {
      toast.error("Please select a customer")
      return
    }

    if (items.length === 0) {
      toast.error("Please add at least one item")
      return
    }

    setSubmitting(true)

    try {
      const { subtotal, taxAmount, total } = calculateTotals()

      const invoiceData = {
        ...formData,
        status,
        subtotal,
        tax_amount: taxAmount,
        total_amount: total,
        items: items.map((item) => ({
          breed_id: item.breed_id || null,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total_price: item.total_price,
          chick_age_days: item.chick_age_days,
        })),
      }

      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(invoiceData),
      })

      if (response.ok) {
        const invoice = await response.json()
        toast.success(`Invoice ${status === "draft" ? "saved as draft" : "created"} successfully`)

        // Reset form
        setFormData(initialFormData)
        setItems([])
        setSelectedCustomer(null)

        return invoice
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to create invoice")
      }
    } catch (error) {
      toast.error(`Failed to create invoice: ${error instanceof Error ? error.message : "Unknown error"}`)
    } finally {
      setSubmitting(false)
    }
  }

  const { subtotal, taxAmount, total } = calculateTotals()

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="text-muted-foreground">Loading...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Create Invoice</h2>
        <p className="text-muted-foreground">Create a new invoice for your customers</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Invoice Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customer">Select Customer *</Label>
                <Select value={formData.customer_id} onValueChange={handleCustomerChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedCustomer && (
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">{selectedCustomer.name}</h4>
                  <div className="text-sm text-muted-foreground space-y-1">
                    {selectedCustomer.email && <div>Email: {selectedCustomer.email}</div>}
                    {selectedCustomer.phone && <div>Phone: {selectedCustomer.phone}</div>}
                    {selectedCustomer.address && (
                      <div>
                        Address: {selectedCustomer.address}
                        {selectedCustomer.city && `, ${selectedCustomer.city}`}
                        {selectedCustomer.state && `, ${selectedCustomer.state}`}
                        {selectedCustomer.postal_code && ` ${selectedCustomer.postal_code}`}
                      </div>
                    )}
                    {selectedCustomer.tax_number && <div>Tax Number: {selectedCustomer.tax_number}</div>}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Invoice Details */}
          <Card>
            <CardHeader>
              <CardTitle>Invoice Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="invoice_date">Invoice Date</Label>
                  <Input
                    id="invoice_date"
                    type="date"
                    value={formData.invoice_date}
                    onChange={(e) => setFormData({ ...formData, invoice_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="due_date">Due Date</Label>
                  <Input
                    id="due_date"
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tax_rate">Tax Rate (%)</Label>
                <Input
                  id="tax_rate"
                  type="number"
                  step="0.01"
                  value={formData.tax_rate}
                  onChange={(e) => setFormData({ ...formData, tax_rate: Number.parseFloat(e.target.value) || 0 })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Invoice Items */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Invoice Items</CardTitle>
                <Button onClick={addItem} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {items.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No items added yet</p>
                  <Button onClick={addItem} variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Item
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <div className="space-y-2">
                              <Select
                                value={item.breed_id || ""}
                                onValueChange={(value) => updateItem(item.id, "breed_id", value)}
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select breed (optional)" />
                                </SelectTrigger>
                                <SelectContent>
                                  {breeds.map((breed) => (
                                    <SelectItem key={breed.id} value={breed.id}>
                                      {breed.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Input
                                placeholder="Description"
                                value={item.description}
                                onChange={(e) => updateItem(item.id, "description", e.target.value)}
                              />
                              {item.breed_id && (
                                <Input
                                  type="number"
                                  placeholder="Chick age (days)"
                                  value={item.chick_age_days || 1}
                                  onChange={(e) =>
                                    updateItem(item.id, "chick_age_days", Number.parseInt(e.target.value) || 1)
                                  }
                                  min="1"
                                  max="7"
                                />
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateItem(item.id, "quantity", Number.parseInt(e.target.value) || 1)}
                              min="1"
                              className="w-20"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              value={item.unit_price === 0 ? "" : item.unit_price}
                              onChange={(e) =>
                                updateItem(item.id, "unit_price", Number.parseFloat(e.target.value) || 0)
                              }
                              onFocus={(e) => e.target.select()}
                              min="0"
                              className="w-24"
                              placeholder="0.00"
                            />
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">${item.total_price.toFixed(2)}</div>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(item.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notes and Terms */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Internal notes (not visible on invoice)"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="terms">Terms & Conditions</Label>
                <Textarea
                  id="terms"
                  placeholder="Payment terms and conditions"
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Invoice Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Invoice Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax ({formData.tax_rate}%):</span>
                  <span>${taxAmount.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <Button
                  onClick={() => handleSubmit("draft")}
                  disabled={submitting}
                  variant="outline"
                  className="w-full"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save as Draft
                </Button>
                <Button onClick={() => handleSubmit("sent")} disabled={submitting} className="w-full">
                  <FileText className="h-4 w-4 mr-2" />
                  Create Invoice
                </Button>
              </div>
            </CardContent>
          </Card>

          {items.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Items Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="truncate mr-2">
                        {item.description || "Untitled Item"} × {item.quantity}
                      </span>
                      <span>${item.total_price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
