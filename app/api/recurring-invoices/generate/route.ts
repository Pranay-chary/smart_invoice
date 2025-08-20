import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { sendEmail } from "@/lib/email"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    // Get all recurring invoices that need to be generated
    const dueInvoices = await sql`
      SELECT ri.*, u.email, u.first_name 
      FROM recurring_invoices ri
      JOIN users u ON ri.user_id = u.id
      WHERE ri.status = 'active'
        AND ri.next_generation <= CURRENT_DATE
    `

    const results = []

    for (const recurringInvoice of dueInvoices) {
      try {
        // Create new invoice
        const newInvoice = await sql`
          INSERT INTO invoices (
            user_id, vendor, amount, currency, category, description,
            invoice_number, invoice_date, status
          )
          VALUES (
            ${recurringInvoice.user_id},
            ${recurringInvoice.vendor},
            ${recurringInvoice.amount},
            ${recurringInvoice.currency},
            ${recurringInvoice.category},
            ${recurringInvoice.description},
            ${"REC-" + Date.now()},
            CURRENT_DATE,
            'pending'
          )
          RETURNING *
        `

        // Update next generation date
        const nextDate = calculateNextDate(recurringInvoice.next_generation, recurringInvoice.frequency)

        await sql`
          UPDATE recurring_invoices 
          SET next_generation = ${nextDate}
          WHERE id = ${recurringInvoice.id}
        `

        // Send email if auto_send is enabled
        if (recurringInvoice.auto_send && recurringInvoice.email) {
          await sendEmail({
            to: recurringInvoice.email,
            subject: `New Invoice from ${recurringInvoice.vendor}`,
            html: `
              <h2>New Recurring Invoice Generated</h2>
              <p>Hello ${recurringInvoice.first_name},</p>
              <p>A new invoice has been automatically generated:</p>
              <ul>
                <li><strong>Vendor:</strong> ${recurringInvoice.vendor}</li>
                <li><strong>Amount:</strong> ${recurringInvoice.currency} ${recurringInvoice.amount}</li>
                <li><strong>Description:</strong> ${recurringInvoice.description}</li>
              </ul>
              <p>Please log in to your dashboard to view and pay this invoice.</p>
            `,
          })
        }

        results.push({
          recurringInvoiceId: recurringInvoice.id,
          newInvoiceId: newInvoice[0].id,
          vendor: recurringInvoice.vendor,
          amount: recurringInvoice.amount,
          emailSent: recurringInvoice.auto_send,
        })
      } catch (error) {
        console.error(`Error processing recurring invoice ${recurringInvoice.id}:`, error)
      }
    }

    return NextResponse.json({
      success: true,
      generated: results.length,
      results,
    })
  } catch (error) {
    console.error("Error generating recurring invoices:", error)
    return NextResponse.json({ error: "Failed to generate recurring invoices" }, { status: 500 })
  }
}

function calculateNextDate(currentDate: string, frequency: string): string {
  const date = new Date(currentDate)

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
