import { type NextRequest, NextResponse } from "next/server"
import { generateObject } from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

const forecastSchema = z.object({
  nextMonthPrediction: z.number(),
  next3MonthsPrediction: z.number(),
  yearlyPrediction: z.number(),
  trends: z.array(
    z.object({
      category: z.string(),
      trend: z.enum(["increasing", "decreasing", "stable"]),
      percentage: z.number(),
      reasoning: z.string(),
    }),
  ),
  insights: z.array(z.string()),
  recommendations: z.array(z.string()),
})

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json()

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    // Get historical expense data
    const expenses = await sql`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        category,
        SUM(amount) as total_amount,
        COUNT(*) as transaction_count
      FROM invoices 
      WHERE user_id = ${userId} 
        AND created_at >= NOW() - INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', created_at), category
      ORDER BY month DESC
    `

    const subscriptions = await sql`
      SELECT 
        name,
        amount,
        frequency,
        category,
        status
      FROM subscriptions 
      WHERE user_id = ${userId}
    `

    const { object } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: forecastSchema,
      prompt: `
        Analyze this financial data and provide forecasting insights:
        
        Historical Expenses (last 12 months):
        ${JSON.stringify(expenses, null, 2)}
        
        Active Subscriptions:
        ${JSON.stringify(subscriptions, null, 2)}
        
        Provide:
        1. Predictions for next month, next 3 months, and yearly spending
        2. Trends by category (increasing/decreasing/stable)
        3. Key insights about spending patterns
        4. Actionable recommendations for cost optimization
        
        Consider seasonality, subscription costs, and historical patterns.
      `,
    })

    return NextResponse.json({
      success: true,
      forecast: object,
      dataPoints: expenses.length,
    })
  } catch (error) {
    console.error("AI forecasting error:", error)
    return NextResponse.json({ error: "Failed to generate forecast" }, { status: 500 })
  }
}
