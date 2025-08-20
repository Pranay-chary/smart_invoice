import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    const { userId, format, dateRange, categories } = await request.json()

    if (!userId || !format) {
      return NextResponse.json({ message: "Missing required parameters" }, { status: 400 })
    }

    // Get invoice data
    let query = `
      SELECT i.*, s.name as subscription_name 
      FROM invoices i
      LEFT JOIN subscriptions s ON i.vendor = s.name
      WHERE i.user_id = $1
    `
    const params = [userId]

    if (dateRange?.start && dateRange?.end) {
      query += ` AND i.invoice_date BETWEEN $${params.length + 1} AND $${params.length + 2}`
      params.push(dateRange.start, dateRange.end)
    }

    if (categories?.length > 0) {
      query += ` AND i.category = ANY($${params.length + 1})`
      params.push(categories)
    }

    query += ` ORDER BY i.invoice_date DESC`

    const invoices = await sql(query, params)

    if (format === "csv") {
      // Generate CSV
      const csvHeaders = "Date,Vendor,Amount,Category,Description,Invoice Number\n"
      const csvData = invoices
        .map(
          (inv: any) =>
            `${inv.invoice_date},${inv.vendor},"${inv.amount}",${inv.category},"${inv.description}",${inv.invoice_number}`,
        )
        .join("\n")

      const csv = csvHeaders + csvData

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="invoices-${Date.now()}.csv"`,
        },
      })
    }

    if (format === "json") {
      return NextResponse.json({
        data: invoices,
        summary: {
          totalInvoices: invoices.length,
          totalAmount: invoices.reduce((sum: number, inv: any) => sum + Number(inv.amount), 0),
          categories: [...new Set(invoices.map((inv: any) => inv.category))],
        },
      })
    }

    return NextResponse.json({ message: "Unsupported format" }, { status: 400 })
  } catch (error) {
    console.error("Export error:", error)
    return NextResponse.json({ message: "Export failed" }, { status: 500 })
  }
}
