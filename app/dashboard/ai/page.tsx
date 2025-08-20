"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Brain, TrendingUp, PieChart, Lightbulb, Repeat, Shield, AlertTriangle, DollarSign, Target } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"

interface SpendingInsight {
  id: number
  type: string
  title: string
  description: string
  confidence: number
}

interface CategoryData {
  name: string
  amount: number
  percentage: number
}

interface Recommendation {
  id: number
  type: string
  title: string
  description: string
  priority: string
  savings: number
}

interface SubscriptionOptimization {
  id: number
  subscription: string
  suggestion: string
  savings: number
}

interface FraudAlert {
  id: number
  title: string
  description: string
  riskLevel: string
  detectedAt: string
}

export default function AIAnalysisPage() {
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [spendingInsights, setSpendingInsights] = useState<SpendingInsight[]>([])
  const [categoryAnalysis, setCategoryAnalysis] = useState<CategoryData[]>([])
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [subscriptionOptimizations, setSubscriptionOptimizations] = useState<SubscriptionOptimization[]>([])
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>([])
  const { toast } = useToast()

  useEffect(() => {
    fetchAIAnalysis()
  }, [])

  const fetchAIAnalysis = async () => {
    try {
      // Simulate AI analysis
      await new Promise((resolve) => setTimeout(resolve, 2000))

      setSpendingInsights([
        {
          id: 1,
          type: "increase",
          title: "Technology spending increased by 23%",
          description: "Your technology expenses have grown significantly this month compared to last month.",
          confidence: 87,
        },
        {
          id: 2,
          type: "pattern",
          title: "Recurring entertainment subscriptions",
          description: "You have 5 active entertainment subscriptions totaling $67.95/month.",
          confidence: 95,
        },
        {
          id: 3,
          type: "anomaly",
          title: "Unusual utility bill amount",
          description: "Your electricity bill is 40% higher than usual. Consider checking for energy efficiency.",
          confidence: 78,
        },
      ])

      setCategoryAnalysis([
        { name: "Technology", amount: 1250.0, percentage: 35 },
        { name: "Entertainment", amount: 890.5, percentage: 25 },
        { name: "Utilities", amount: 675.25, percentage: 19 },
        { name: "Food", amount: 534.75, percentage: 15 },
        { name: "Other", amount: 213.5, percentage: 6 },
      ])

      setRecommendations([
        {
          id: 1,
          type: "savings",
          title: "Bundle streaming services",
          description: "Consider bundling Netflix, Hulu, and Disney+ for potential savings.",
          priority: "high",
          savings: 15.99,
        },
        {
          id: 2,
          type: "optimization",
          title: "Switch to annual billing",
          description: "Save 20% on Adobe Creative Cloud by switching to annual billing.",
          priority: "medium",
          savings: 127.8,
        },
        {
          id: 3,
          type: "alert",
          title: "Unused subscription detected",
          description: "You haven't used your Gym membership in 3 months.",
          priority: "high",
          savings: 49.99,
        },
      ])

      setSubscriptionOptimizations([
        {
          id: 1,
          subscription: "Adobe Creative Cloud",
          suggestion: "Switch to annual billing for 20% discount",
          savings: 10.6,
        },
        {
          id: 2,
          subscription: "Multiple Streaming Services",
          suggestion: "Bundle Netflix, Hulu, Disney+ for better pricing",
          savings: 15.99,
        },
      ])

      setFraudAlerts([])
    } catch (error) {
      toast({ title: "Error", description: "Failed to fetch AI analysis", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const runAnalysis = async () => {
    setAnalyzing(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 3000))
      await fetchAIAnalysis()
      toast({ title: "Success", description: "AI analysis completed successfully!" })
    } finally {
      setAnalyzing(false)
    }
  }

  const getInsightIcon = (type: string) => {
    const icons = {
      increase: "bg-red-100 text-red-600",
      pattern: "bg-blue-100 text-blue-600",
      anomaly: "bg-yellow-100 text-yellow-600",
    }
    return icons[type as keyof typeof icons] || "bg-gray-100 text-gray-600"
  }

  const getInsightIconComponent = (type: string) => {
    const components = {
      increase: TrendingUp,
      pattern: Repeat,
      anomaly: AlertTriangle,
    }
    return components[type as keyof typeof components] || TrendingUp
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      Technology: "bg-blue-500",
      Entertainment: "bg-green-500",
      Utilities: "bg-yellow-500",
      Food: "bg-red-500",
      Other: "bg-gray-500",
    }
    return colors[category as keyof typeof colors] || "bg-gray-500"
  }

  const getRecommendationIcon = (type: string) => {
    const icons = {
      savings: "bg-green-100 text-green-600",
      optimization: "bg-blue-100 text-blue-600",
      alert: "bg-red-100 text-red-600",
    }
    return icons[type as keyof typeof icons] || "bg-gray-100 text-gray-600"
  }

  const getRecommendationIconComponent = (type: string) => {
    const components = {
      savings: DollarSign,
      optimization: Target,
      alert: AlertTriangle,
    }
    return components[type as keyof typeof components] || Lightbulb
  }

  const getPriorityClass = (priority: string) => {
    const classes = {
      high: "bg-red-100 text-red-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-green-100 text-green-800",
    }
    return classes[priority as keyof typeof classes] || "bg-gray-100 text-gray-800"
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI Analysis</h1>
            <p className="text-gray-600">Smart insights and recommendations for your finances</p>
          </div>
          <Button onClick={runAnalysis} disabled={analyzing}>
            <Brain className="h-4 w-4 mr-2" />
            {analyzing ? "Analyzing..." : "Run Analysis"}
          </Button>
        </div>

        {/* AI Insights Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spending Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
                Spending Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {spendingInsights.map((insight) => {
                    const IconComponent = getInsightIconComponent(insight.type)
                    return (
                      <div key={insight.id} className="p-4 border rounded-lg">
                        <div className="flex items-start">
                          <div
                            className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center mr-3 ${getInsightIcon(insight.type)}`}
                          >
                            <IconComponent className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{insight.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                            <div className="mt-2 flex items-center">
                              <span className="text-xs text-gray-500">Confidence: </span>
                              <div className="ml-2 flex-1 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-600 h-2 rounded-full"
                                  style={{ width: `${insight.confidence}%` }}
                                ></div>
                              </div>
                              <span className="ml-2 text-xs text-gray-500">{insight.confidence}%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Category Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="h-5 w-5 mr-2 text-green-600" />
                Category Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="flex justify-between items-center">
                        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {categoryAnalysis.map((category) => (
                    <div key={category.name} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-900">{category.name}</span>
                        <span className="text-sm text-gray-600">
                          {formatCurrency(category.amount)} ({category.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`${getCategoryColor(category.name)} h-2 rounded-full`}
                          style={{ width: `${category.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Lightbulb className="h-5 w-5 mr-2 text-yellow-600" />
              Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-20 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.map((recommendation) => {
                  const IconComponent = getRecommendationIconComponent(recommendation.type)
                  return (
                    <div key={recommendation.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-start">
                        <div
                          className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center mr-3 ${getRecommendationIcon(recommendation.type)}`}
                        >
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 mb-2">{recommendation.title}</h4>
                          <p className="text-sm text-gray-600 mb-3">{recommendation.description}</p>
                          <div className="flex items-center justify-between">
                            <Badge className={getPriorityClass(recommendation.priority)}>
                              {recommendation.priority} priority
                            </Badge>
                            <span className="text-xs text-gray-500">
                              Save: {formatCurrency(recommendation.savings)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscription Optimization */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Repeat className="h-5 w-5 mr-2 text-purple-600" />
              Subscription Optimization
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-16 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {subscriptionOptimizations.map((optimization) => (
                  <div key={optimization.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{optimization.subscription}</h4>
                        <p className="text-sm text-gray-600 mt-1">{optimization.suggestion}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-green-600">
                          Save {formatCurrency(optimization.savings)}
                        </p>
                        <p className="text-xs text-gray-500">per month</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Fraud Detection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2 text-red-600" />
              Fraud Detection
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="animate-pulse">
                <div className="h-16 bg-gray-200 rounded"></div>
              </div>
            ) : fraudAlerts.length === 0 ? (
              <div className="text-center py-8">
                <Shield className="h-12 w-12 text-green-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">No Fraud Detected</h4>
                <p className="text-gray-600">All your transactions appear secure</p>
              </div>
            ) : (
              <div className="space-y-4">
                {fraudAlerts.map((alert) => (
                  <div key={alert.id} className="p-4 border-l-4 border-red-500 bg-red-50 rounded">
                    <div className="flex items-start">
                      <AlertTriangle className="h-5 w-5 text-red-600 mr-3 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-medium text-red-900">{alert.title}</h4>
                        <p className="text-sm text-red-700 mt-1">{alert.description}</p>
                        <div className="mt-2 flex items-center space-x-4">
                          <span className="text-xs text-red-600">Risk Level: {alert.riskLevel}</span>
                          <span className="text-xs text-red-600">{formatDate(alert.detectedAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
