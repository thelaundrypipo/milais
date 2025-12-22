"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Plus, FileText, DollarSign, Clock, CheckCircle } from "lucide-react"
import { InvoiceActions } from "./invoice-actions"
import { toast } from "sonner"

interface Invoice {
  id: string
  invoice_number: string
  invoice_date: string
  due_date: string
  status: string
  subtotal: number
  tax_amount: number
  total_amount: number
  customers: {
    id: string
    name: string
    email?: string
    phone?: string
  }
  created_at: string
}

interface InvoiceStats {
  total_invoices: number
  total_revenue: number
  pending_amount: number
  overdue_count: number
}

const statusColors = {
  draft: "bg-gray-100 text-gray-800",
  sent: "bg-blue-100 text-blue-800",
  paid: "bg-green-100 text-green-800",
  overdue: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-600",
}

const statusLabels = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
  cancelled: "Cancelled",
}

export function InvoiceManagement() {
  const router = useRouter()
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [stats, setStats] = useState<InvoiceStats>({
    total_invoices: 0,
    total_revenue: 0,
    pending_amount: 0,
    overdue_count: 0,
  })

  useEffect(() => {
    fetchInvoices()
  }, [])

  useEffect(() => {
    filterInvoices()
  }, [invoices, searchTerm, statusFilter])

  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/invoices")
      if (response.ok) {
        const data = await response.json()
        setInvoices(data)
        calculateStats(data)
      }
    } catch (error) {
      console.error("Error fetching invoices:", error)
      toast.error("Failed to load invoices")
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (invoiceData: Invoice[]) => {
    const stats = invoiceData.reduce(
      (acc, invoice) => {
        acc.total_invoices += 1

        if (invoice.status === "paid") {
          acc.total_revenue += invoice.total_amount
        } else if (invoice.status === "sent") {
          acc.pending_amount += invoice.total_amount
        } else if (invoice.status === "overdue") {
          acc.overdue_count += 1
          acc.pending_amount += invoice.total_amount
        }

        return acc
      },
      { total_invoices: 0, total_revenue: 0, pending_amount: 0, overdue_count: 0 },
    )

    setStats(stats)
  }

  const filterInvoices = () => {
    let filtered = invoices

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((invoice) => invoice.status === statusFilter)
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (invoice) =>
          invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
          invoice.customers.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          invoice.customers.email?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredInvoices(filtered)
  }

  const updateInvoiceStatus = async (invoiceId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        toast.success("Invoice status updated successfully")
        fetchInvoices()
      } else {
        throw new Error("Failed to update invoice status")
      }
    } catch (error) {
      console.error("Error updating invoice status:", error)
      toast.error("Failed to update invoice status")
    }
  }

  const deleteInvoice = async (invoiceId: string) => {
    if (!confirm("Are you sure you want to delete this invoice?")) return

    try {
      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast.success("Invoice deleted successfully")
        fetchInvoices()
      } else {
        throw new Error("Failed to delete invoice")
      }
    } catch (error) {
      console.error("Error deleting invoice:", error)
      toast.error("Failed to delete invoice")
    }
  }

  const isOverdue = (dueDate: string, status: string) => {
    return status === "sent" && new Date(dueDate) < new Date()
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="text-muted-foreground">Loading invoices...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Invoice Management</h2>
          <p className="text-muted-foreground">Manage all your invoices and track payments</p>
        </div>
        <Button onClick={() => router.push("/dashboard/invoices/new")}>
          <Plus className="h-4 w-4 mr-2" />
          Create Invoice
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_invoices}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.total_revenue.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.pending_amount.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.overdue_count}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Invoices ({filteredInvoices.length})</CardTitle>
          <CardDescription>All your invoices in one place</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search invoices..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filteredInvoices.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                {searchTerm || statusFilter !== "all" ? "No invoices match your filters" : "No invoices found"}
              </p>
              <Button onClick={() => router.push("/dashboard/invoices/new")}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Invoice
              </Button>
            </div>
          ) : (
            <Tabs defaultValue="table" className="w-full">
              <TabsList>
                <TabsTrigger value="table">Table View</TabsTrigger>
                <TabsTrigger value="cards">Card View</TabsTrigger>
              </TabsList>

              <TabsContent value="table">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInvoices.map((invoice) => {
                        const overdue = isOverdue(invoice.due_date, invoice.status)
                        const currentStatus = overdue ? "overdue" : invoice.status

                        return (
                          <TableRow key={invoice.id}>
                            <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{invoice.customers.name}</div>
                                {invoice.customers.email && (
                                  <div className="text-sm text-muted-foreground">{invoice.customers.email}</div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{new Date(invoice.invoice_date).toLocaleDateString()}</TableCell>
                            <TableCell>
                              <div className={overdue ? "text-red-600 font-medium" : ""}>
                                {new Date(invoice.due_date).toLocaleDateString()}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Select
                                value={currentStatus}
                                onValueChange={(value) => updateInvoiceStatus(invoice.id, value)}
                              >
                                <SelectTrigger className="w-32">
                                  <Badge className={statusColors[currentStatus as keyof typeof statusColors]}>
                                    {statusLabels[currentStatus as keyof typeof statusLabels]}
                                  </Badge>
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="draft">Draft</SelectItem>
                                  <SelectItem value="sent">Sent</SelectItem>
                                  <SelectItem value="paid">Paid</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="font-medium">${invoice.total_amount.toFixed(2)}</TableCell>
                            <TableCell className="text-right">
                              <InvoiceActions
                                invoiceId={invoice.id}
                                invoiceNumber={invoice.invoice_number}
                                status={invoice.status}
                                onDelete={() => deleteInvoice(invoice.id)}
                              />
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>

              <TabsContent value="cards">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredInvoices.map((invoice) => {
                    const overdue = isOverdue(invoice.due_date, invoice.status)
                    const currentStatus = overdue ? "overdue" : invoice.status

                    return (
                      <Card key={invoice.id}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{invoice.invoice_number}</CardTitle>
                            <Badge className={statusColors[currentStatus as keyof typeof statusColors]}>
                              {statusLabels[currentStatus as keyof typeof statusLabels]}
                            </Badge>
                          </div>
                          <CardDescription>{invoice.customers.name}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Date:</span>
                              <span>{new Date(invoice.invoice_date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Due:</span>
                              <span className={overdue ? "text-red-600 font-medium" : ""}>
                                {new Date(invoice.due_date).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex justify-between font-medium">
                              <span>Amount:</span>
                              <span>${invoice.total_amount.toFixed(2)}</span>
                            </div>
                          </div>
                          <div className="mt-4 flex justify-end">
                            <InvoiceActions
                              invoiceId={invoice.id}
                              invoiceNumber={invoice.invoice_number}
                              status={invoice.status}
                              onDelete={() => deleteInvoice(invoice.id)}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
