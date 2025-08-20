"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { FileText, Upload, X, Search, Filter, CreditCard } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { PaymentStatus } from "@/components/payment-status"
import { RazorpayPayment } from "@/components/razorpay-payment"

interface Invoice {
  id: number
  vendor: string
  amount: number
  invoice_date: string
  invoice_number: string
  category: string
  status: 'pending' | 'paid' | 'failed' | 'canceled' | 'overdue'
  description: string
}

export default function InvoicesPage() {
  const [loading, setLoading] = useState(true)
  const [invoices, setInvoices] = useState<Invoice[]>([
    {
      id: 1,
      vendor: "Netflix",
      amount: 15.99,
      invoice_date: "2025-05-29",
      invoice_number: "INV-001",
      category: "entertainment",
      status: "paid" as const,
      description: "Monthly subscription",
    },
    {
      id: 2,
      vendor: "AWS",
      amount: 89.45,
      invoice_date: "2025-05-28",
      invoice_number: "INV-002",
      category: "technology",
      status: "pending" as const,
      description: "Cloud services",
    },
    {
      id: 3,
      vendor: "Electric Company",
      amount: 125.50,
      invoice_date: "2025-05-25",
      invoice_number: "INV-003",
      category: "utilities",
      status: "overdue" as const,
      description: "Monthly electricity bill",
    },
  ])
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [paymentData, setPaymentData] = useState<{ orderId: string; amount: number; currency: string } | null>(null)

  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    category: "all",
    dateRange: "all",
  })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  useEffect(() => {
    fetchInvoices()
  }, [])

  const fetchInvoices = async () => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      setInvoices([
        {
          id: 1,
          vendor: "Netflix",
          amount: 15.99,
          invoice_date: "2025-05-29",
          invoice_number: "INV-001",
          category: "entertainment",
          status: "paid",
          description: "Monthly subscription",
        },
        {
          id: 2,
          vendor: "AWS",
          amount: 89.45,
          invoice_date: "2025-05-28",
          invoice_number: "INV-002",
          category: "technology",
          status: "pending",
          description: "Cloud hosting services",
        },
        {
          id: 3,
          vendor: "Spotify",
          amount: 9.99,
          invoice_date: "2025-05-27",
          invoice_number: "INV-003",
          category: "entertainment",
          status: "paid",
          description: "Music streaming",
        },
        {
          id: 4,
          vendor: "Adobe",
          amount: 52.99,
          invoice_date: "2025-05-26",
          invoice_number: "INV-004",
          category: "technology",
          status: "pending",
          description: "Creative Cloud subscription",
        },
        {
          id: 5,
          vendor: "Electric Company",
          amount: 125.5,
          invoice_date: "2025-05-25",
          invoice_number: "INV-005",
          category: "utilities",
          status: "overdue",
          description: "Monthly electricity bill",
        },
      ])
    } catch (error) {
      toast({ title: "Error", description: "Failed to fetch invoices", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const filteredInvoices = invoices.filter((invoice) => {
    if (
      filters.search &&
      !invoice.vendor.toLowerCase().includes(filters.search.toLowerCase()) &&
      !invoice.description.toLowerCase().includes(filters.search.toLowerCase())
    ) {
      return false
    }
    if (filters.status !== "all" && invoice.status !== filters.status) return false
    if (filters.category !== "all" && invoice.category !== filters.category) return false
    return true
  })

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    setUploadedFiles([...uploadedFiles, ...files])
  }

  const removeFile = (fileToRemove: File) => {
    setUploadedFiles(uploadedFiles.filter((file) => file !== fileToRemove))
  }

  const processUpload = async () => {
    setUploading(true)
    try {
      // Simulate OCR processing
      await new Promise((resolve) => setTimeout(resolve, 3000))

      // Add processed invoices to the list
      const newInvoices: Invoice[] = uploadedFiles.map((file, index) => ({
        id: Date.now() + index,
        vendor: "Extracted Vendor",
        amount: Math.random() * 100 + 10,
        invoice_date: new Date().toISOString().split("T")[0],
        invoice_number: `INV-${Date.now() + index}`,
        category: "technology",
        status: "pending" as const,
        description: "OCR extracted invoice",
      }))

      setInvoices([...newInvoices, ...invoices])
      setShowUploadModal(false)
      setUploadedFiles([])
      toast({ title: "Success", description: `${uploadedFiles.length} invoices processed successfully!` })
    } catch (error) {
      toast({ title: "Error", description: "Failed to process invoices", variant: "destructive" })
    } finally {
      setUploading(false)
    }
  }

  const handlePayment = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setShowPaymentDialog(true)
  }

  const processPayment = async () => {
    if (!selectedInvoice) return

    try {
      // Create Razorpay order
      const response = await fetch('/api/payment/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: selectedInvoice.amount,
          currency: 'INR',
          receipt: `inv_${selectedInvoice.id}`,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setPaymentData(data);
      } else {
        throw new Error(data.error || 'Failed to create payment order');
      }
    } catch (error) {
      toast({
        title: 'Payment Failed',
        description: error instanceof Error ? error.message : 'Failed to process payment',
        variant: 'destructive',
      });
    }
  }

  const handlePaymentSuccess = (response: any) => {
    if (!selectedInvoice) return;

    // Update invoice status
    setInvoices(invoices.map(inv =>
      inv.id === selectedInvoice.id ? { ...inv, status: 'paid' } : inv
    ));

    setShowPaymentDialog(false);
    setPaymentData(null);
  }

  const handlePaymentError = (error: any) => {
    toast({
      title: 'Payment Failed',
      description: error instanceof Error ? error.message : 'Failed to process payment',
      variant: 'destructive',
    });
    setPaymentData(null);
  }

  const deleteInvoice = (invoice: Invoice) => {
    if (confirm("Are you sure you want to delete this invoice?")) {
      setInvoices(invoices.filter((inv) => inv.id !== invoice.id))
      toast({ title: "Success", description: "Invoice deleted successfully" })
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString()
  }

  const getStatusClass = (status: string) => {
    const classes = {
      paid: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      overdue: "bg-red-100 text-red-800",
    }
    return classes[status as keyof typeof classes] || "bg-gray-100 text-gray-800"
  }

  const getCategoryLabel = (category: string) => {
    const labels = {
      technology: "Technology",
      entertainment: "Entertainment",
      utilities: "Utilities",
      food: "Food & Dining",
      transportation: "Transportation",
      healthcare: "Healthcare",
      education: "Education",
      other: "Other",
    }
    return labels[category as keyof typeof labels] || category
  }

  return (
    <DashboardLayout>
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Payment</DialogTitle>
            <DialogDescription>
              Click below to proceed with the Razorpay payment
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Button
              className="flex items-center justify-center gap-2"
              onClick={() => processPayment()}
            >
              <CreditCard className="h-4 w-4" />
              Pay with Razorpay
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {paymentData && (
        <RazorpayPayment
          orderId={paymentData.orderId}
          amount={paymentData.amount}
          currency={paymentData.currency}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
        />
      )}
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Invoices</h1>
            <p className="text-gray-600">Manage and track your invoices</p>
          </div>
          <Button onClick={() => setShowUploadModal(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Upload Invoice
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Search by vendor or description..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={filters.category} onValueChange={(value) => setFilters({ ...filters, category: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    <SelectItem value="technology">Technology</SelectItem>
                    <SelectItem value="entertainment">Entertainment</SelectItem>
                    <SelectItem value="utilities">Utilities</SelectItem>
                    <SelectItem value="food">Food & Dining</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="dateRange">Date Range</Label>
                <Select
                  value={filters.dateRange}
                  onValueChange={(value) => setFilters({ ...filters, dateRange: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All time</SelectItem>
                    <SelectItem value="thisMonth">This month</SelectItem>
                    <SelectItem value="lastMonth">Last month</SelectItem>
                    <SelectItem value="last3Months">Last 3 months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Invoices Table */}
        <Card>
          <CardHeader>
            <CardTitle>Invoice List</CardTitle>
            <CardDescription>
              {filteredInvoices.length} of {invoices.length} invoices
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-16 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No invoices found</h3>
                <p className="text-gray-500 mb-4">Upload your first invoice to get started</p>
                <Button onClick={() => setShowUploadModal(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Invoice
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vendor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredInvoices.map((invoice) => (
                      <tr key={invoice.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <FileText className="h-5 w-5 text-blue-600" />
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{invoice.vendor}</div>
                              <div className="text-sm text-gray-500">{invoice.invoice_number}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {formatCurrency(invoice.amount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(invoice.invoice_date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant="secondary">{getCategoryLabel(invoice.category)}</Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <PaymentStatus status={invoice.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            {(invoice.status === "pending" || invoice.status === "overdue") && (
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => handlePayment(invoice)}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                Pay
                              </Button>
                            )}
                            <Button variant="ghost" size="sm">
                              View
                            </Button>
                            <Button variant="ghost" size="sm">
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteInvoice(invoice)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Upload Invoices</h3>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Drag and drop files or click to select</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button onClick={() => fileInputRef.current?.click()}>Select Files</Button>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium mb-2">Selected Files:</h4>
                  <ul className="space-y-2">
                    {uploadedFiles.map((file, index) => (
                      <li key={index} className="flex items-center justify-between text-sm">
                        <span>{file.name}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(file)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex justify-end space-x-3 mt-6">
                <Button variant="outline" onClick={() => setShowUploadModal(false)}>
                  Cancel
                </Button>
                <Button onClick={processUpload} disabled={uploadedFiles.length === 0 || uploading}>
                  {uploading ? "Processing..." : "Process"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
