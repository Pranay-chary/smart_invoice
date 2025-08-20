"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { TrendingUp, TrendingDown, Brain, Target, PiggyBank, AlertTriangle, RefreshCw, Download } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"

interface ForecastData {
  nextMonthPrediction: number
  next3MonthsPrediction: number
  yearlyPrediction: number
  trends: Array<{
    category: string
    trend: "increasing" | "decreasing" | "stable"
    percentage: number
    reasoning: string
  }>
  insights: string[]
  recommendations: string[]
}

interface SavingsInsight {
  totalPotentialSavings: number
  recommendations: Array<{
    type: string
    title: string
    description: string
    potentialSavings: number
    priority: "high" | "medium" | "low"
    actionSteps: string[]
  }>
  duplicateSubscriptions: Array<{
    services: string[]
    category: string
    potentialSavings: number
  }>
  unusedSubscriptions: Array<{
    name: string
    amount: number
    reasoning: string
  }>
}

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [forecast, setForecast] = useState<ForecastData | null>(null)
  const [savings, setSavings] = useState<SavingsInsight | null>(null)
  const [spendingData, setSpendingData] = useState<any[]>([])
  const [categoryData, setCategoryData] = useState<any[]>([])
  const { toast } = useToast()

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const userId = 1 // Replace with actual user ID from auth

      // Fetch AI forecast
      const forecastResponse = await fetch("/api/ai/forecast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })

      if (forecastResponse.ok) {
        const forecastData = await forecastResponse.json()
        setForecast(forecastData.forecast)
      }

      // Fetch savings insights
      const savingsResponse = await fetch("/api/ai/savings-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })

      if (savingsResponse.ok) {
        const savingsData = await savingsResponse.json()
        setSavings(savingsData.insights)
      }

      // Mock spending data for charts
      setSpendingData([
        { month: "Jan", amount: 2400, predicted: 2200 },
        { month: "Feb", amount: 1398, predicted: 1800 },
        { month: "Mar", amount: 9800, predicted: 2400 },
        { month: "Apr", amount: 3908, predicted: 2600 },
        { month: "May", amount: 4800, predicted: 2800 },
        { month: "Jun", amount: 3800, predicted: 3000 },
      ])

      setCategoryData([
        { name: "Technology", value: 35, amount: 1200 },
        { name: "Entertainment", value: 25, amount: 850 },
        { name: "Utilities", value: 20, amount: 680 },
        { name: "Food", value: 15, amount: 510 },
        { name: "Other", value: 5, amount: 170 },
      ])
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch analytics data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount)
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "increasing":
        return <TrendingUp className="h-4 w-4 text-red-500" />
      case "decreasing":
        return <TrendingDown className="h-4 w-4 text-green-500" />
      default:
        return <div className="h-4 w-4 rounded-full bg-gray-400" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"]

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Smart Analytics</h1>
            <p className="text-gray-600">AI-powered insights and forecasting</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={fetchAnalytics} disabled={loading} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* AI Forecast Cards */}
        {forecast && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Next Month Prediction</CardTitle>
                <Brain className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(forecast.nextMonthPrediction)}</div>
                <p className="text-xs text-muted-foreground">AI-powered forecast</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">3-Month Outlook</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(forecast.next3MonthsPrediction)}</div>
                <p className="text-xs text-muted-foreground">Quarterly projection</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Yearly Forecast</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(forecast.yearlyPrediction)}</div>
                <p className="text-xs text-muted-foreground">Annual estimate</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Savings Insights */}
        {savings && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PiggyBank className="h-5 w-5 mr-2" />
                Savings Opportunities
              </CardTitle>
              <CardDescription>Potential savings: {formatCurrency(savings.totalPotentialSavings)}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {savings.recommendations.slice(0, 3).map((rec, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{rec.title}</h4>
                      <div className="flex items-center gap-2">
                        <Badge className={getPriorityColor(rec.priority)}>{rec.priority}</Badge>
                        <span className="text-sm font-medium text-green-600">
                          {formatCurrency(rec.potentialSavings)}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{rec.description}</p>
                    <div className="space-y-1">
                      {rec.actionSteps.slice(0, 2).map((step, stepIndex) => (
                        <div key={stepIndex} className="text-xs text-gray-500 flex items-center">
                          <div className="w-1 h-1 bg-gray-400 rounded-full mr-2" />
                          {step}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spending Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Spending Trend & Forecast</CardTitle>
              <CardDescription>Actual vs Predicted spending</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  amount: {
                    label: "Actual",
                    color: "hsl(var(--chart-1))",
                  },
                  predicted: {
                    label: "Predicted",
                    color: "hsl(var(--chart-2))",
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={spendingData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="amount" stroke="var(--color-amount)" strokeWidth={2} name="Actual" />
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      stroke="var(--color-predicted)"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="Predicted"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Spending by Category</CardTitle>
              <CardDescription>Distribution of expenses</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  value: {
                    label: "Percentage",
                    color: "hsl(var(--chart-1))",
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights */}
        {forecast && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Category Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {forecast.trends.map((trend, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {getTrendIcon(trend.trend)}
                        <div>
                          <div className="font-medium">{trend.category}</div>
                          <div className="text-sm text-gray-500">{trend.reasoning}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`text-sm font-medium ${
                            trend.trend === "increasing"
                              ? "text-red-600"
                              : trend.trend === "decreasing"
                                ? "text-green-600"
                                : "text-gray-600"
                          }`}
                        >
                          {trend.percentage > 0 ? "+" : ""}
                          {trend.percentage}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* AI Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="h-5 w-5 mr-2" />
                  AI Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {forecast.recommendations.map((rec, index) => (
                    <div key={index} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-blue-800">{rec}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
