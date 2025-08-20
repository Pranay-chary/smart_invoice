"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Repeat, Plus, Calendar, Mail, Edit, Trash2, Play, Pause, Clock } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"

interface RecurringInvoice {
  id: number
  template_name: string
  vendor: string
  amount: number
  currency: string
  frequency: string
  start_date: string
  end_date?: string
  category: string
  description: string
  auto_send: boolean
  email_template: string
  status: string
  next_generation: string
  created_at: string
}

export default function RecurringInvoicesPage() {
  const [loading, setLoading] = useState(true)
  const [recurringInvoices, setRecurringInvoices] = useState<RecurringInvoice[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [newTemplate, setNewTemplate] = useState({
    template_name: "",
    vendor: "",
    amount: "",
    currency: "INR",
    frequency: "monthly",
    start_date: "",
    end_date: "",
    category: "technology",
    description: "",
    auto_send: false,
    email_template: "",
  })
  const { toast } = useToast()

  useEffect(() => {
    fetchRecurringInvoices()
  }, [])

  const fetchRecurringInvoices = async () => {
    try {
      const userId = 1 // Replace with actual user ID from auth
      const response = await fetch(`/api/recurring-invoices?userId=${userId}`)

      if (response.ok) {
        const data = await response.json()
        setRecurringInvoices(data.recurringInvoices || [])
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch recurring invoices",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const createRecurringInvoice = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const userId = 1 // Replace with actual user ID from auth
      const response = await fetch("/api/recurring-invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          templateName: newTemplate.template_name,
          vendor: newTemplate.vendor,
          amount: Number.parseFloat(newTemplate.amount),
          currency: newTemplate.currency,
          frequency: newTemplate.frequency,
          startDate: newTemplate.start_date,
          endDate: newTemplate.end_date || null,
          category: newTemplate.category,
          description: newTemplate.description,
          autoSend: newTemplate.auto_send,
          emailTemplate: newTemplate.email_template,
        }),
      })

      if (response.ok) {
        await fetchRecurringInvoices()
        setShowAddModal(false)
        setNewTemplate({
          template_name: "",
          vendor: "",
          amount: "",
          currency: "INR",
          frequency: "monthly",
          start_date: "",
          end_date: "",
          category: "technology",
          description: "",
          auto_send: false,
          email_template: "",
        })
        toast({
          title: "Success",
          description: "Recurring invoice template created successfully!",
        })
      } else {
        throw new Error("Failed to create recurring invoice")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create recurring invoice template",
        variant: "destructive",
      })
    }
  }

  const generateInvoices = async () => {
    try {
      const response = await fetch("/api/recurring-invoices/generate", {
        method: "POST",
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: "Success",
          description: `Generated ${data.generated} new invoices!`,
        })
        await fetchRecurringInvoices()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate invoices",
        variant: "destructive",
      })
    }
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
    }).format(amount)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "paused":
        return "bg-yellow-100 text-yellow-800"
      case "completed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getFrequencyLabel = (frequency: string) => {
    const labels = {
      weekly: "Weekly",
      monthly: "Monthly",
      quarterly: "Quarterly",
      yearly: "Yearly",
    }
    return labels[frequency as keyof typeof labels] || frequency
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Recurring Invoices</h1>
            <p className="text-gray-600">Automate your recurring billing</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={generateInvoices} variant="outline">
              <Clock className="h-4 w-4 mr-2" />
              Generate Due
            </Button>
            <Button onClick={() => setShowAddModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Template
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Templates</CardTitle>
              <Repeat className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{recurringInvoices.filter((r) => r.status === "active").length}</div>
              <p className="text-xs text-muted-foreground">
                {recurringInvoices.filter((r) => r.status === "paused").length} paused
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(
                  recurringInvoices
                    .filter((r) => r.status === "active" && r.frequency === "monthly")
                    .reduce((sum, r) => sum + r.amount, 0),
                  "INR",
                )}
              </div>
              <p className="text-xs text-muted-foreground">From monthly templates</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Next Generation</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {
                  recurringInvoices
                    .filter((r) => r.status === "active")
                    .filter((r) => new Date(r.next_generation) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).length
                }
              </div>
              <p className="text-xs text-muted-foreground">Due in next 7 days</p>
            </CardContent>
          </Card>
        </div>

        {/* Templates Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white rounded-lg shadow p-6 h-64 bg-gray-200"></div>
              </div>
            ))}
          </div>
        ) : recurringInvoices.length === 0 ? (
          <div className="text-center py-12">
            <Repeat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No recurring templates</h3>
            <p className="text-gray-500 mb-4">Create your first recurring invoice template</p>
            <Button onClick={() => setShowAddModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recurringInvoices.map((template) => (
              <Card key={template.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{template.template_name}</CardTitle>
                      <p className="text-sm text-gray-500">{template.vendor}</p>
                    </div>
                    <Badge className={getStatusColor(template.status)}>{template.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Amount</span>
                    <span className="text-lg font-semibold">{formatCurrency(template.amount, template.currency)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Frequency</span>
                    <span className="text-sm font-medium">{getFrequencyLabel(template.frequency)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Next Generation</span>
                    <span className="text-sm font-medium">{formatDate(template.next_generation)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Auto Send</span>
                    <div className="flex items-center gap-1">
                      {template.auto_send && <Mail className="h-3 w-3 text-blue-600" />}
                      <span className="text-sm">{template.auto_send ? "Enabled" : "Disabled"}</span>
                    </div>
                  </div>

                  {template.description && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-gray-600">{template.description}</p>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-3 border-t">
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        {template.status === "active" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <Button variant="ghost" size="sm" className="text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Add Template Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">Create Recurring Invoice Template</h3>

              <form onSubmit={createRecurringInvoice} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="template_name">Template Name</Label>
                    <Input
                      id="template_name"
                      type="text"
                      required
                      placeholder="e.g., Monthly Netflix Bill"
                      value={newTemplate.template_name}
                      onChange={(e) => setNewTemplate({ ...newTemplate, template_name: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="vendor">Vendor</Label>
                    <Input
                      id="vendor"
                      type="text"
                      required
                      placeholder="e.g., Netflix"
                      value={newTemplate.vendor}
                      onChange={(e) => setNewTemplate({ ...newTemplate, vendor: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      required
                      placeholder="0.00"
                      value={newTemplate.amount}
                      onChange={(e) => setNewTemplate({ ...newTemplate, amount: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      value={newTemplate.currency}
                      onValueChange={(value) => setNewTemplate({ ...newTemplate, currency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INR">INR</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="frequency">Frequency</Label>
                    <Select
                      value={newTemplate.frequency}
                      onValueChange={(value) => setNewTemplate({ ...newTemplate, frequency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="start_date">Start Date</Label>
                    <Input
                      id="start_date"
                      type="date"
                      required
                      value={newTemplate.start_date}
                      onChange={(e) => setNewTemplate({ ...newTemplate, start_date: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="end_date">End Date (Optional)</Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={newTemplate.end_date}
                      onChange={(e) => setNewTemplate({ ...newTemplate, end_date: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={newTemplate.category}
                    onValueChange={(value) => setNewTemplate({ ...newTemplate, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technology">Technology</SelectItem>
                      <SelectItem value="entertainment">Entertainment</SelectItem>
                      <SelectItem value="utilities">Utilities</SelectItem>
                      <SelectItem value="food">Food & Dining</SelectItem>
                      <SelectItem value="healthcare">Healthcare</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Optional description for this recurring invoice"
                    value={newTemplate.description}
                    onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="auto_send"
                    checked={newTemplate.auto_send}
                    onCheckedChange={(checked) => setNewTemplate({ ...newTemplate, auto_send: checked })}
                  />
                  <Label htmlFor="auto_send">Auto-send invoices via email</Label>
                </div>

                {newTemplate.auto_send && (
                  <div>
                    <Label htmlFor="email_template">Email Template (Optional)</Label>
                    <Textarea
                      id="email_template"
                      placeholder="Custom email message for auto-sent invoices"
                      value={newTemplate.email_template}
                      onChange={(e) => setNewTemplate({ ...newTemplate, email_template: e.target.value })}
                    />
                  </div>
                )}

                <div className="flex justify-end space-x-3 mt-6">
                  <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Create Template</Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
