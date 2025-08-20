"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { analysisCategories } from "@/lib/utils"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface Subscription {
  id: number
  name: string
  amount: number
  frequency: "weekly" | "monthly" | "yearly"
  next_payment: string
  category: string
  status: "active" | "paused" | "cancelled"
  reminder_days: number
}

interface SubscriptionAnalysisProps {
  subscriptions: Subscription[]
}

export function SubscriptionAnalysis({ subscriptions }: SubscriptionAnalysisProps) {
  const [activeTab, setActiveTab] = useState("spending")

  const activeSubscriptions = subscriptions.filter((sub) => sub.status === "active")

  // Calculate monthly spending by category
  const monthlyCategorySpending = activeSubscriptions.reduce((acc, sub) => {
    const monthlyAmount = sub.frequency === "yearly"
      ? sub.amount / 12
      : sub.frequency === "weekly"
        ? sub.amount * 4.33
        : sub.amount

    acc[sub.category] = (acc[sub.category] || 0) + monthlyAmount
    return acc
  }, {} as Record<string, number>)

  const categoryData = Object.entries(monthlyCategorySpending).map(([name, amount]) => ({
    name,
    amount: Math.round(amount * 100) / 100,
  }))

  // Find potential savings
  const duplicateSubscriptions = activeSubscriptions.reduce((acc, sub) => {
    if (!acc[sub.category]) {
      acc[sub.category] = []
    }
    acc[sub.category].push(sub)
    return acc
  }, {} as Record<string, Subscription[]>)

  const savingsOpportunities = Object.entries(duplicateSubscriptions)
    .filter(([_, subs]) => subs.length > 1)
    .map(([category, subs]) => ({
      category,
      subscriptions: subs,
      totalSpent: subs.reduce((total, sub) => {
        const monthlyAmount = sub.frequency === "yearly"
          ? sub.amount / 12
          : sub.frequency === "weekly"
            ? sub.amount * 4.33
            : sub.amount
        return total + monthlyAmount
      }, 0),
    }))

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Subscription Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="spending" className="space-y-4" onValueChange={setActiveTab}>
          <TabsList>
            {Object.keys(analysisCategories).map((tab) => (
              <TabsTrigger key={tab} value={tab} className="capitalize">
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="spending" className="space-y-4">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`₹${value}`, "Monthly Spend"]} />
                  <Bar dataKey="amount" fill="#4f46e5" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Key Insights:</h4>
              <ul className="list-disc list-inside space-y-1">
                {categoryData.map(({ name, amount }) => (
                  <li key={name}>
                    {name}: ₹{amount.toFixed(2)} per month
                  </li>
                ))}
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="savings" className="space-y-4">
            <div className="space-y-4">
              <h4 className="font-semibold">Potential Savings Opportunities:</h4>
              {savingsOpportunities.length > 0 ? (
                <ul className="space-y-4">
                  {savingsOpportunities.map(({ category, subscriptions, totalSpent }) => (
                    <li key={category} className="space-y-2">
                      <p className="font-medium">
                        {category} - ₹{Math.round(totalSpent * 100) / 100} monthly
                      </p>
                      <ul className="list-disc list-inside pl-4 space-y-1">
                        {subscriptions.map((sub) => (
                          <li key={sub.id}>
                            {sub.name} - ₹{sub.amount} {sub.frequency}
                          </li>
                        ))}
                      </ul>
                      <p className="text-sm text-gray-600">
                        Consider consolidating these subscriptions or looking for bundle deals.
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-600">No duplicate subscriptions found.</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="subscriptions" className="space-y-4">
            <div className="space-y-4">
              <h4 className="font-semibold">Subscription Optimization:</h4>
              <ul className="space-y-4">
                {activeSubscriptions.map((sub) => (
                  <li key={sub.id} className="space-y-2">
                    <p className="font-medium">{sub.name}</p>
                    <div className="pl-4 space-y-1 text-sm">
                      <p>Current Plan: ₹{sub.amount} {sub.frequency}</p>
                      {sub.frequency === "monthly" && sub.amount > 500 && (
                        <p className="text-green-600">
                          Tip: Check if annual subscription offers better value
                        </p>
                      )}
                      {sub.status === "active" && (
                        <p className="text-blue-600">
                          Next payment on {new Date(sub.next_payment).toLocaleDateString("en-IN")}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="taxes" className="space-y-4">
            <div className="space-y-4">
              <h4 className="font-semibold">GST Benefits:</h4>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  For business subscriptions, you may be eligible for Input Tax Credit (ITC) under GST.
                </p>
                <ul className="list-disc list-inside space-y-2">
                  {activeSubscriptions
                    .filter(sub => ["technology", "professional"].includes(sub.category))
                    .map(sub => (
                      <li key={sub.id}>
                        {sub.name}: Potential 18% GST ITC on ₹{sub.amount} {sub.frequency}
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
