import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const recurringInvoices = await sql`
      SELECT * FROM recurring_invoices 
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `

    return NextResponse.json({
      success: true,
      recurringInvoices,
    })
  } catch (error) {
    console.error("Error fetching recurring invoices:", error)
    return NextResponse.json({ error: "Failed to fetch recurring invoices" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const {
      userId,
      templateName,
      vendor,
      amount,
      currency,
      frequency,
      startDate,
      endDate,
      category,
      description,
      autoSend,
      emailTemplate,
    } = await request.json()

    if (!userId || !templateName || !vendor || !amount || !frequency || !startDate) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Calculate next generation date
    const nextGeneration = calculateNextDate(startDate, frequency)

    const result = await sql`
      INSERT INTO recurring_invoices (
        user_id, template_name, vendor, amount, currency, frequency,
        start_date, end_date, category, description, auto_send,
        email_template, next_generation
      )
      VALUES (
        ${userId}, ${templateName}, ${vendor}, ${amount}, ${currency || "INR"},
        ${frequency}, ${startDate}, ${endDate || null}, ${category || "other"},
        ${description || ""}, ${autoSend || false}, ${emailTemplate || ""},
        ${nextGeneration}
      )
      RETURNING *
    `

    return NextResponse.json({
      success: true,
      recurringInvoice: result[0],
    })
  } catch (error) {
    console.error("Error creating recurring invoice:", error)
    return NextResponse.json({ error: "Failed to create recurring invoice" }, { status: 500 })
  }
}

function calculateNextDate(startDate: string, frequency: string): string {
  const date = new Date(startDate)

  switch (frequency) {
    case "weekly":
      date.setDate(date.getDate() + 7)
      break
    case "monthly":
      date.setMonth(date.getMonth() + 1)
      break
    case "quarterly":
      date.setMonth(date.getMonth() + 3)
      break
    case "yearly":
      date.setFullYear(date.getFullYear() + 1)
      break
    default:
      date.setMonth(date.getMonth() + 1)
  }

  return date.toISOString().split("T")[0]
}
