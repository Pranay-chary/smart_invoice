import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const from = searchParams.get("from")
    const to = searchParams.get("to")
    const amount = searchParams.get("amount")

    if (!from || !to || !amount) {
      return NextResponse.json({ error: "Missing required parameters: from, to, amount" }, { status: 400 })
    }

    // Get latest exchange rate
    let rate = await getExchangeRate(from, to)

    if (!rate) {
      // Fetch from external API if not in database
      rate = await fetchExchangeRate(from, to)

      // Store in database
      await sql`
        INSERT INTO currency_rates (from_currency, to_currency, rate, date)
        VALUES (${from}, ${to}, ${rate}, CURRENT_DATE)
        ON CONFLICT (from_currency, to_currency, date)
        DO UPDATE SET rate = ${rate}
      `
    }

    const convertedAmount = Number.parseFloat(amount) * rate

    return NextResponse.json({
      success: true,
      from,
      to,
      originalAmount: Number.parseFloat(amount),
      convertedAmount,
      rate,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Currency conversion error:", error)
    return NextResponse.json({ error: "Failed to convert currency" }, { status: 500 })
  }
}

async function getExchangeRate(from: string, to: string): Promise<number | null> {
  try {
    const result = await sql`
      SELECT rate FROM currency_rates 
      WHERE from_currency = ${from} 
        AND to_currency = ${to} 
        AND date = CURRENT_DATE
      LIMIT 1
    `

    return result[0]?.rate || null
  } catch (error) {
    console.error("Error getting exchange rate from database:", error)
    return null
  }
}

async function fetchExchangeRate(from: string, to: string): Promise<number> {
  // In production, you would use a real exchange rate API like:
  // - ExchangeRate-API
  // - Fixer.io
  // - CurrencyAPI

  // For simulation, return mock rates
  const mockRates: Record<string, Record<string, number>> = {
    USD: { INR: 83.12, EUR: 0.85, GBP: 0.73 },
    INR: { USD: 0.012, EUR: 0.01, GBP: 0.0088 },
    EUR: { USD: 1.18, INR: 98.45, GBP: 0.86 },
    GBP: { USD: 1.37, INR: 113.89, EUR: 1.16 },
  }

  return mockRates[from]?.[to] || 1
}

export async function POST(request: NextRequest) {
  try {
    const { rates } = await request.json()

    if (!rates || !Array.isArray(rates)) {
      return NextResponse.json({ error: "Invalid rates data" }, { status: 400 })
    }

    // Bulk insert/update rates
    for (const rate of rates) {
      await sql`
        INSERT INTO currency_rates (from_currency, to_currency, rate, date)
        VALUES (${rate.from}, ${rate.to}, ${rate.rate}, ${rate.date})
        ON CONFLICT (from_currency, to_currency, date)
        DO UPDATE SET rate = ${rate.rate}
      `
    }

    return NextResponse.json({
      success: true,
      updated: rates.length,
    })
  } catch (error) {
    console.error("Error updating currency rates:", error)
    return NextResponse.json({ error: "Failed to update currency rates" }, { status: 500 })
  }
}
