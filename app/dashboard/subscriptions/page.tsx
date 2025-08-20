"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Repeat, DollarSign, Calendar, Plus, Edit, Trash2 } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { RazorpaySubscription } from "@/components/razorpay-subscription"
import { PaymentStatus } from "@/components/payment-status"
import { indianCategories, indianSubscriptionProviders, formatCurrency, formatDate } from "@/lib/utils"
import { SubscriptionAnalysis } from "@/components/subscription-analysis"
import { IndianBankDetails } from "@/components/indian-bank-details"

type SubscriptionFrequency = 'weekly' | 'monthly' | 'yearly'
type SubscriptionStatus = 'active' | 'paused' | 'cancelled'
type CategoryValue = (typeof indianCategories)[number]['value']
type ProviderCategory = (typeof indianSubscriptionProviders)[number]['category']

interface Subscription {
  id: number
  name: string
  amount: number
  frequency: SubscriptionFrequency
  next_payment: string
  category: CategoryValue
  status: SubscriptionStatus
  reminder_days: number
  provider?: string
}

export default function SubscriptionsPage() {
  const [loading, setLoading] = useState(true)
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null)
  const [subscriptionData, setSubscriptionData] = useState<{ subscriptionId: string } | null>(null)
  const [showBankDetails, setShowBankDetails] = useState(false)
  const [bankVerified, setBankVerified] = useState(false)
  const [newSubscription, setNewSubscription] = useState<{
    name: string
    amount: string
    frequency: SubscriptionFrequency
    next_payment: string
    category: CategoryValue
    reminder_days: number
    provider: string
  }>({
    name: "",
    amount: "",
    frequency: "monthly",
    next_payment: "",
    category: indianCategories[0].value,
    reminder_days: 3,
    provider: "",
  })
  const { toast } = useToast()

  useEffect(() => {
    fetchSubscriptions()
  }, [])

  const fetchSubscriptions = async () => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      setSubscriptions([
        {
          id: 1,
          name: "Netflix",
          amount: 15.99,
          frequency: "monthly",
          next_payment: "2025-06-15",
          category: "entertainment",
          status: "active",
          reminder_days: 3,
        },
        {
          id: 2,
          name: "Spotify",
          amount: 9.99,
          frequency: "monthly",
          next_payment: "2025-06-10",
          category: "entertainment",
          status: "active",
          reminder_days: 5,
        },
        {
          id: 3,
          name: "Adobe Creative Cloud",
          amount: 52.99,
          frequency: "monthly",
          next_payment: "2025-06-20",
          category: "technology",
          status: "active",
          reminder_days: 7,
        },
        {
          id: 4,
          name: "GitHub Pro",
          amount: 4.0,
          frequency: "monthly",
          next_payment: "2025-06-22",
          category: "technology",
          status: "active",
          reminder_days: 3,
        },
        {
          id: 5,
          name: "Gym Membership",
          amount: 49.99,
          frequency: "monthly",
          next_payment: "2025-06-25",
          category: "healthcare",
          status: "paused",
          reminder_days: 5,
        },
      ])
    } catch (error) {
      toast({ title: "Error", description: "Failed to fetch subscriptions", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const activeSubscriptions = subscriptions.filter((sub) => sub.status === "active")

  const monthlyTotal = activeSubscriptions.reduce((total, sub) => {
    const amount = Number.parseFloat(sub.amount.toString())
    switch (sub.frequency) {
      case "weekly":
        return total + amount * 4.33 // Average weeks per month
      case "yearly":
        return total + amount / 12
      default: // monthly
        return total + amount
    }
  }, 0)

  const nextPaymentDate =
    activeSubscriptions.length > 0
      ? activeSubscriptions
          .map((sub) => new Date(sub.next_payment))
          .sort((a, b) => a.getTime() - b.getTime())[0]
          .toLocaleDateString()
      : "N/A"

  const addSubscription = (e: React.FormEvent) => {
    e.preventDefault()

    const subscription: Subscription = {
      id: Date.now(),
      name: newSubscription.name,
      amount: Number.parseFloat(newSubscription.amount),
      frequency: newSubscription.frequency,
      next_payment: newSubscription.next_payment,
      category: newSubscription.category,
      status: "active",
      reminder_days: newSubscription.reminder_days,
    }

    setSubscriptions([...subscriptions, subscription])
    setShowAddModal(false)

    // Reset form
    setNewSubscription({
      name: "",
      amount: "",
      frequency: "monthly",
      next_payment: "",
      category: indianCategories[0].value,
      reminder_days: 3,
      provider: "",
    })

    toast({ title: "Success", description: "Subscription added successfully!" })
  }

  const handleSubscriptionPayment = async (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setShowBankDetails(true);
  };

  const handleBankDetailsSubmit = async (bankDetails: any) => {
    try {
      // Store bank details securely or use them for verification
      setBankVerified(true);
      setShowBankDetails(false);
      
      if (!selectedSubscription) return;

      // Create Razorpay subscription
      const response = await fetch('/api/subscription/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: `plan_${selectedSubscription.id}`,
          interval: selectedSubscription.frequency,
          totalCount: selectedSubscription.frequency === 'yearly' ? 1 : 12,
          bankDetails: {
            accountNumber: bankDetails.accountNumber,
            ifscCode: bankDetails.ifscCode,
            accountHolderName: bankDetails.accountHolderName,
            bankName: bankDetails.bankName,
          },
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setSubscriptionData(data);
        setShowPaymentDialog(true);
      } else {
        throw new Error(data.error || 'Failed to create subscription');
      }
    } catch (error) {
      toast({
        title: 'Subscription Failed',
        description: error instanceof Error ? error.message : 'Failed to process subscription',
        variant: 'destructive',
      });
    }
  };

  const handlePaymentSuccess = (response: any) => {
    if (!selectedSubscription) return;

    // Update subscription status
    setSubscriptions(subscriptions.map(sub =>
      sub.id === selectedSubscription.id
        ? {
            ...sub,
            status: 'active',
            next_payment: calculateNextPaymentDate(sub.frequency)
          }
        : sub
    ));

    setShowPaymentDialog(false);
    setSubscriptionData(null);
    setSelectedSubscription(null);

    toast({
      title: 'Success',
      description: 'Subscription payment processed successfully',
    });
  };

  const handlePaymentError = (error: any) => {
    toast({
      title: 'Payment Failed',
      description: error instanceof Error ? error.message : 'Failed to process payment',
      variant: 'destructive',
    });
    setSubscriptionData(null);
    setSelectedSubscription(null);
  };

  const calculateNextPaymentDate = (frequency: string) => {
    const date = new Date();
    switch (frequency) {
      case 'weekly':
        date.setDate(date.getDate() + 7);
        break;
      case 'yearly':
        date.setFullYear(date.getFullYear() + 1);
        break;
      default: // monthly
        date.setMonth(date.getMonth() + 1);
    }
    return date.toISOString().split('T')[0];
  };

  const deleteSubscription = (subscription: Subscription) => {
    if (confirm("Are you sure you want to delete this subscription?")) {
      setSubscriptions(subscriptions.filter((sub) => sub.id !== subscription.id))
      toast({ title: "Success", description: "Subscription deleted successfully" })
    }
  }



  const getStatusClass = (status: string) => {
    const classes = {
      active: "bg-green-100 text-green-800",
      paused: "bg-yellow-100 text-yellow-800",
      cancelled: "bg-red-100 text-red-800",
    }
    return classes[status as keyof typeof classes] || "bg-gray-100 text-gray-800"
  }

  const getCategoryLabel = (category: string) => {
    const labels = {
      technology: "Technology",
      entertainment: "Entertainment",
      utilities: "Utilities",
      food: "Food & Dining",
      healthcare: "Healthcare",
      education: "Education",
      other: "Other",
    }
    return labels[category as keyof typeof labels] || category
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Subscriptions</h1>
            <p className="text-gray-600">Manage your recurring subscriptions</p>
          </div>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Subscription
          </Button>
        </div>

        {/* Analysis Section */}
        <div className="mb-6">
          <SubscriptionAnalysis subscriptions={subscriptions} />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <Repeat className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeSubscriptions.length}</div>
              <p className="text-xs text-muted-foreground">
                {subscriptions.length - activeSubscriptions.length} inactive
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(monthlyTotal)}</div>
              <p className="text-xs text-muted-foreground">Estimated monthly cost</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Next Payment</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{nextPaymentDate}</div>
              <p className="text-xs text-muted-foreground">Upcoming payment date</p>
            </CardContent>
          </Card>
        </div>

        {/* Subscriptions Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white rounded-lg shadow p-6 h-48 bg-gray-200"></div>
              </div>
            ))}
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="text-center py-12">
            <Repeat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No subscriptions found</h3>
            <p className="text-gray-500 mb-4">Add your first subscription to get started</p>
            <Button onClick={() => setShowAddModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add First Subscription
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subscriptions.map((subscription) => (
              <Card key={subscription.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Repeat className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="ml-3">
                        <CardTitle className="text-lg">{subscription.name}</CardTitle>
                        <p className="text-sm text-gray-500">{getCategoryLabel(subscription.category)}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteSubscription(subscription)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Amount</span>
                    <span className="text-lg font-semibold text-gray-900">{formatCurrency(subscription.amount)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Frequency</span>
                    <span className="text-sm font-medium text-gray-900 capitalize">{subscription.frequency}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Next Payment</span>
                    <span className="text-sm font-medium text-gray-900">{formatDate(subscription.next_payment)}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Status</span>
                    <PaymentStatus status={subscription.status === "active" ? "paid" : "pending"} />
                  </div>

                  {subscription.status === "active" && new Date(subscription.next_payment) <= new Date() && (
                    <div className="pt-3 border-t">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">Payment Due</span>
                        <Button
                          onClick={() => handleSubscriptionPayment(subscription)}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          Pay Now
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Reminder</span>
                      <span className="text-xs text-gray-900">{subscription.reminder_days} days before</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Add Subscription Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Add New Subscription</h3>

              <form onSubmit={addSubscription} className="space-y-4">
                <div>
                  <Label htmlFor="provider">Service Provider</Label>
                  <Select
                    value={newSubscription.provider}
                    onValueChange={(value: string) => {
                      const provider = indianSubscriptionProviders.find((p) => p.name === value);
                      setNewSubscription({
                        ...newSubscription,
                        provider: value,
                        name: value,
                        category: (provider?.category as CategoryValue) || indianCategories[0].value
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a service provider" />
                    </SelectTrigger>
                    <SelectContent>
                      {indianSubscriptionProviders.map((provider) => (
                        <SelectItem key={provider.name} value={provider.name}>
                          {provider.name}
                        </SelectItem>
                      ))}
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {newSubscription.provider === "other" && (
                  <div>
                    <Label htmlFor="name">Custom Subscription Name</Label>
                    <Input
                      id="name"
                      type="text"
                      required
                      placeholder="Enter subscription name"
                      value={newSubscription.name}
                      onChange={(e) => setNewSubscription({ ...newSubscription, name: e.target.value })}
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={newSubscription.amount}
                    onChange={(e) => setNewSubscription({ ...newSubscription, amount: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="frequency">Frequency</Label>
                  <Select
                    value={newSubscription.frequency}
                    onValueChange={(value) => setNewSubscription({ ...newSubscription, frequency: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="next_payment">Next Payment Date</Label>
                  <Input
                    id="next_payment"
                    type="date"
                    required
                    value={newSubscription.next_payment}
                    onChange={(e) => setNewSubscription({ ...newSubscription, next_payment: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={newSubscription.category}
                    onValueChange={(value: CategoryValue) => setNewSubscription({ ...newSubscription, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {indianCategories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="reminder_days">Reminder Days</Label>
                  <Input
                    id="reminder_days"
                    type="number"
                    min="1"
                    max="30"
                    placeholder="3"
                    value={newSubscription.reminder_days}
                    onChange={(e) =>
                      setNewSubscription({ ...newSubscription, reminder_days: Number.parseInt(e.target.value) || 3 })
                    }
                  />
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Subscription</Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Payment Dialog */}
      {showPaymentDialog && subscriptionData && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Confirm Subscription</h3>
            <p className="text-gray-600 mb-4">
              You are about to subscribe to {selectedSubscription.name} for{' '}
              {formatCurrency(selectedSubscription.amount)} {selectedSubscription.frequency}
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowPaymentDialog(false);
                  setSubscriptionData(null);
                  setSelectedSubscription(null);
                }}
              >
                Cancel
              </Button>
              <RazorpaySubscription
                subscriptionId={subscriptionData.subscriptionId}
                planName={selectedSubscription.name}
                description={`${selectedSubscription.frequency} subscription to ${selectedSubscription.name}`}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
              />
            </div>
          </div>
        </div>
      )}

      {/* Bank Details Dialog */}
      <IndianBankDetails
        open={showBankDetails}
        onClose={() => {
          setShowBankDetails(false);
          setSelectedSubscription(null);
        }}
        onSubmit={handleBankDetailsSubmit}
      />
    </DashboardLayout>
  )
}
