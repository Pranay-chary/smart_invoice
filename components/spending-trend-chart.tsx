"use client"

import { useMemo } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"

interface SpendingTrendChartProps {
  data: {
    date: string
    amount: number
    category: string
  }[]
}

export function SpendingTrendChart({ data }: SpendingTrendChartProps) {
  const monthlyData = useMemo(() => {
    const groupedByMonth = data.reduce((acc, item) => {
      const date = new Date(item.date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
      
      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: monthKey,
          total: 0,
          categories: {} as Record<string, number>,
        }
      }
      
      acc[monthKey].total += item.amount
      acc[monthKey].categories[item.category] = (acc[monthKey].categories[item.category] || 0) + item.amount
      
      return acc
    }, {} as Record<string, { month: string; total: number; categories: Record<string, number> }>)

    return Object.values(groupedByMonth).sort((a, b) => a.month.localeCompare(b.month))
  }, [data])

  const categories = useMemo(() => {
    const uniqueCategories = new Set<string>()
    data.forEach(item => uniqueCategories.add(item.category))
    return Array.from(uniqueCategories)
  }, [data])

  const colors = [
    "#2563eb", // blue
    "#dc2626", // red
    "#16a34a", // green
    "#d97706", // amber
    "#7c3aed", // violet
    "#db2777", // pink
  ]

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Monthly Spending Trend</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickFormatter={(value) => {
                  const [year, month] = value.split("-")
                  return `${new Date(parseInt(year), parseInt(month) - 1).toLocaleString("default", {
                    month: "short",
                  })} ${year}`
                }}
              />
              <YAxis
                tickFormatter={(value) => formatCurrency(value)}
              />
              <Tooltip
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name.charAt(0).toUpperCase() + name.slice(1),
                ]}
                labelFormatter={(label) => {
                  const [year, month] = label.split("-")
                  return new Date(parseInt(year), parseInt(month) - 1).toLocaleString("default", {
                    month: "long",
                    year: "numeric",
                  })
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="total"
                name="Total"
                stroke="#0f172a"
                strokeWidth={2}
                dot={false}
              />
              {categories.map((category, index) => (
                <Line
                  key={category}
                  type="monotone"
                  dataKey={(item) => item.categories[category] || 0}
                  name={category.charAt(0).toUpperCase() + category.slice(1)}
                  stroke={colors[index % colors.length]}
                  strokeWidth={2}
                  dot={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}