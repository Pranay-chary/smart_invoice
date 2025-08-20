import { type NextRequest, NextResponse } from "next/server"
import { generateObject } from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

const fraudAnalysisSchema = z.object({
  riskScore: z.number().min(0).max(100),
  riskLevel: z.enum(["low", "medium", "high", "critical"]),
  flags: z.array(
    z.object({
      type: z.enum([
        "duplicate_invoice",
        "unusual_amount",
        "suspicious_vendor",
        "timing_anomaly",
        "format_inconsistency",
        "amount_mismatch",
      ]),
      severity: z.enum(["low", "medium", "high"]),
      description: z.string(),
      confidence: z.number().min(0).max(1),
    }),
  ),
  recommendations: z.array(z.string()),
  requiresReview: z.boolean(),
})

export async function POST(request: NextRequest) {
  try {
    const { invoiceData, userId } = await request.json()

    if (!invoiceData || !userId) {
      return NextResponse.json({ error: "Invoice data and user ID are required" }, { status: 400 })
    }

    // Get historical data for comparison
    const historicalInvoices = await sql`
      SELECT vendor, amount, invoice_number, invoice_date, category
      FROM invoices 
      WHERE user_id = ${userId}
        AND created_at >= NOW() - INTERVAL '6 months'
      ORDER BY created_at DESC
      LIMIT 100
    `

    const recentSimilarInvoices = await sql`
      SELECT vendor, amount, invoice_number, invoice_date
      FROM invoices 
      WHERE user_id = ${userId}
        AND vendor ILIKE ${"%" + invoiceData.vendor + "%"}
        AND created_at >= NOW() - INTERVAL '30 days'
    `

    const { object } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: fraudAnalysisSchema,
      prompt: `
        Analyze this invoice for potential fraud or anomalies:
        
        New Invoice:
        ${JSON.stringify(invoiceData, null, 2)}
        
        Historical Invoices (last 6 months):
        ${JSON.stringify(historicalInvoices.slice(0, 20), null, 2)}
        
        Recent Similar Invoices (last 30 days):
        ${JSON.stringify(recentSimilarInvoices, null, 2)}
        
        Check for:
        1. Duplicate invoices (same vendor, amount, date range)
        2. Unusual amounts compared to historical data
        3. Suspicious vendor names or patterns
        4. Timing anomalies (too frequent, unusual dates)
        5. Format inconsistencies
        6. Amount mismatches or suspicious patterns
        
        Provide a risk score (0-100), risk level, specific flags with confidence,
        and recommendations for handling this invoice.
      `,
    })

    // Store fraud check result
    await sql`
      INSERT INTO fraud_checks (user_id, invoice_data, risk_score, flags)
      VALUES (
        ${userId}, 
        ${JSON.stringify(invoiceData)}, 
        ${object.riskScore}, 
        ${JSON.stringify(object.flags)}
      )
    `

    return NextResponse.json({
      success: true,
      analysis: object,
    })
  } catch (error) {
    console.error("Fraud detection error:", error)
    return NextResponse.json({ error: "Failed to analyze invoice for fraud" }, { status: 500 })
  }
}
