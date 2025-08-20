import { type NextRequest, NextResponse } from "next/server"
import { generateObject } from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

const savingsSchema = z.object({
  totalPotentialSavings: z.number(),
  recommendations: z.array(
    z.object({
      type: z.enum(["subscription_optimization", "duplicate_detection", "price_comparison", "usage_analysis"]),
      title: z.string(),
      description: z.string(),
      potentialSavings: z.number(),
      priority: z.enum(["high", "medium", "low"]),
      actionSteps: z.array(z.string()),
    }),
  ),
  duplicateSubscriptions: z.array(
    z.object({
      services: z.array(z.string()),
      category: z.string(),
      potentialSavings: z.number(),
    }),
  ),
  unusedSubscriptions: z.array(
    z.object({
      name: z.string(),
      amount: z.number(),
      lastUsed: z.string().optional(),
      reasoning: z.string(),
    }),
  ),
})

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json()

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    // Get subscription data
    const subscriptions = await sql`
      SELECT 
        s.*,
        COALESCE(p.last_payment, s.created_at) as last_payment
      FROM subscriptions s
      LEFT JOIN (
        SELECT 
          subscription_id,
          MAX(created_at) as last_payment
        FROM payments 
        WHERE status = 'paid'
        GROUP BY subscription_id
      ) p ON s.id = p.subscription_id
      WHERE s.user_id = ${userId}
        AND s.status = 'active'
    `

    // Get recent expenses by category
    const expenses = await sql`
      SELECT 
        category,
        vendor,
        AVG(amount) as avg_amount,
        COUNT(*) as frequency,
        MAX(created_at) as last_expense
      FROM invoices 
      WHERE user_id = ${userId} 
        AND created_at >= NOW() - INTERVAL '6 months'
      GROUP BY category, vendor
      ORDER BY avg_amount DESC
    `

    const { object } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: savingsSchema,
      prompt: `
        Analyze this financial data to identify savings opportunities:
        
        Active Subscriptions:
        ${JSON.stringify(subscriptions, null, 2)}
        
        Recent Expenses:
        ${JSON.stringify(expenses, null, 2)}
        
        Identify:
        1. Duplicate or overlapping subscriptions
        2. Potentially unused subscriptions (no recent payments)
        3. Opportunities for plan downgrades
        4. Alternative cheaper services
        5. Bulk payment discounts
        
        Provide specific, actionable recommendations with estimated savings.
        Focus on realistic and practical suggestions.
      `,
    })

    return NextResponse.json({
      success: true,
      insights: object,
    })
  } catch (error) {
    console.error("Savings insights error:", error)
    return NextResponse.json({ error: "Failed to generate savings insights" }, { status: 500 })
  }
}
