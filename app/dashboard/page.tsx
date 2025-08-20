"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { FileText, IndianRupee, Repeat, Calendar, Plus, RefreshCw, TrendingUp } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { indiaConfig } from "@/lib/india-config"

interface DashboardStats {
  totalInvoices: number
  monthlySpend: number
  activeSubscriptions: number
  upcomingPayments: number
}

interface MonthlySpending {
  month: string
  amount: number
}

interface RecentInvoice {
  id: number
  vendor: string
  amount: number
  invoice_date: string
  status: string
}

interface UpcomingSubscription {
  id: number
  name: string
  amount: number
  next_payment: string
  frequency: string
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<DashboardStats>({
    totalInvoices: 0,
    monthlySpend: 0,
    activeSubscriptions: 0,
    upcomingPayments: 0,
  })
  const [monthlySpending, setMonthlySpending] = useState<MonthlySpending[]>([])
  const [recentInvoices, setRecentInvoices] = useState<RecentInvoice[]>([])
  const [upcomingSubscriptions, setUpcomingSubscriptions] = useState<UpcomingSubscription[]>([])
  const { toast } = useToast()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Simulate API calls
      await new Promise((resolve) => setTimeout(resolve, 1000))

      setStats({
        totalInvoices: 156,
        monthlySpend: 247500.00, // Amount in INR
        activeSubscriptions: 12,
        upcomingPayments: 5,
      })

      setRecentInvoices([
        {
          id: 1,
          vendor: "Jio Fiber",
          amount: 1499.00,
          invoice_date: "2024-01-15",
          status: "paid",
        },
        {
          id: 2,
          vendor: "AWS India",
          amount: 7845.00,
          invoice_date: "2024-01-14",
          status: "pending",
        },
        {
          id: 3,
          vendor: "Swiggy for Business",
          amount: 12499.00,
          invoice_date: "2024-01-13",
          status: "paid",
        },
      ])

      setUpcomingSubscriptions([
        {
          id: 1,
          name: "Office Space Rent",
          amount: 45000.00,
          next_payment: "2024-01-20",
          frequency: "monthly",
        },
        {
          id: 2,
          name: "Zoho Workspace",
          amount: 2499.00,
          next_payment: "2024-01-22",
          frequency: "monthly",
        },
      ])

      // Set monthly spending data
      setMonthlySpending([
        { month: "Dec", amount: 185750.00 },
        { month: "Jan", amount: 247500.00 },
        { month: "Feb", amount: 225400.00 },
        { month: "Mar", amount: 268500.00 },
        { month: "Apr", amount: 242800.00 },
        { month: "May", amount: 278900.00 },
      ])
    } catch (error) {
      toast({ title: "Error", description: "Failed to fetch dashboard data", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const refreshData = async () => {
    setLoading(true)
    await fetchDashboardData()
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Overview of your financial data</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={refreshData} disabled={loading}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => (window.location.href = "/dashboard/invoices")}>
              <Plus className="h-4 w-4 mr-2" />
              Upload Invoice
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
              ) : (
                <div className="text-2xl font-bold">{stats.totalInvoices}</div>
              )}
              <p className="text-xs text-muted-foreground">+12% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Spend</CardTitle>
              <IndianRupee className="h-5 w-5 text-gray-600" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
              ) : (
                <div className="text-2xl font-bold">₹{stats.monthlySpend.toLocaleString('en-IN')}</div>
              )}
              <p className="text-xs text-muted-foreground">+8% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <Repeat className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
              ) : (
                <div className="text-2xl font-bold">{stats.activeSubscriptions}</div>
              )}
              <p className="text-xs text-muted-foreground">2 new this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Payments</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
              ) : (
                <div className="text-2xl font-bold">{stats.upcomingPayments}</div>
              )}
              <p className="text-xs text-muted-foreground">Next 7 days</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spending Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Monthly Spending Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={monthlySpending}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#6b7280' }}
                      tickLine={{ stroke: '#6b7280' }}
                    />
                    <YAxis
                      tick={{ fill: '#6b7280' }}
                      tickLine={{ stroke: '#6b7280' }}
                      tickFormatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                    />
                    <Tooltip
                      formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Spending']}
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.375rem',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#3b82f6"
                      fillOpacity={1}
                      fill="url(#colorAmount)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Category Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "Technology", amount: 1250, percentage: 35, color: "bg-blue-500" },
                  { name: "Entertainment", amount: 890, percentage: 25, color: "bg-green-500" },
                  { name: "Utilities", amount: 675, percentage: 19, color: "bg-yellow-500" },
                  { name: "Food", amount: 535, percentage: 15, color: "bg-red-500" },
                  { name: "Other", amount: 214, percentage: 6, color: "bg-gray-500" },
                ].map((category) => (
                  <div key={category.name} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">₹{category.amount.toLocaleString('en-IN')}</span>
                      <span className="text-sm text-gray-600">
                        {formatCurrency(category.amount)} ({category.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`${category.color} h-2 rounded-full`}
                        style={{ width: `${category.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Invoices */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Recent Invoices</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => (window.location.href = "/dashboard/invoices")}>
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-16 bg-gray-200 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : recentInvoices.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No invoices found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentInvoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{invoice.vendor}</p>
                        <p className="text-sm text-gray-600">{formatDate(invoice.invoice_date)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">₹{invoice.amount.toLocaleString('en-IN')}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusClass(invoice.status)}`}>
                          {invoice.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Subscriptions */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Upcoming Subscriptions</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => (window.location.href = "/dashboard/subscriptions")}>
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-16 bg-gray-200 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : upcomingSubscriptions.length === 0 ? (
                <div className="text-center py-8">
                  <Repeat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No upcoming subscriptions</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingSubscriptions.map((subscription) => (
                    <div
                      key={subscription.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <p className="font-medium">₹{subscription.amount.toLocaleString('en-IN')}</p>
                        <p className="text-sm text-gray-600">Next payment: {formatDate(subscription.next_payment)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(subscription.amount)}</p>
                        <p className="text-xs text-gray-500">{subscription.frequency}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
