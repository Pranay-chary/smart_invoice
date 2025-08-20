import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { CategoryScale, LinearScale, PointElement, LineElement, Title, Legend } from "chart.js"
import { Bar } from "react-chartjs-2"
import { useToast } from "@/hooks/use-toast"

interface SpendingData {
  month: string
  amount: number
  category: string
}

export function SpendingCharts() {
  const [monthlyData, setMonthlyData] = useState<SpendingData[]>([])
  const [categoryData, setCategoryData] = useState<SpendingData[]>([])
  const { toast } = useToast()

  useEffect(() => {
    fetchSpendingData()
  }, [])

  const fetchSpendingData = async () => {
    try {
      const response = await fetch('/api/analytics/spending')
      const data = await response.json()
      
      // Transform data for charts
      const monthly = data.monthly.map((item: any) => ({
        month: item.month,
        amount: item.amount,
      }))

      const categories = data.categories.map((item: any) => ({
        category: item.category,
        amount: item.total,
      }))

      setMonthlyData(monthly)
      setCategoryData(categories)
    } catch (error) {
      console.error("Error fetching spending data:", error)
      toast({
        title: "Error",
        description: "Failed to fetch spending data",
        variant: "destructive",
      })
    }
  }

  const monthlyChartConfig = {
    data: monthlyData,
    x: "month",
    y: "amount",
    title: "Monthly Spending",
  }

  const categoryChartConfig = {
    data: categoryData,
    x: "category",
    y: "amount",
    title: "Category-wise Spending",
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Monthly Spending</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="amount" stroke="#2563eb" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Category-wise Spending</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <Bar
              data={categoryData}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: "top" as const,
                  },
                  title: {
                    display: true,
                    text: "Category-wise Spending",
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                  },
                },
              }}
            />
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
