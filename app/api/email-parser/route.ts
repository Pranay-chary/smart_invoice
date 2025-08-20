import { type NextRequest, NextResponse } from "next/server"
import { generateObject } from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

const invoiceExtractionSchema = z.object({
  vendor: z.string(),
  amount: z.number(),
  currency: z.string(),
  invoiceNumber: z.string().optional(),
  invoiceDate: z.string(),
  dueDate: z.string().optional(),
  category: z.string(),
  description: z.string(),
  confidence: z.number().min(0).max(1),
  extractedFields: z.object({
    total: z.number(),
    tax: z.number().optional(),
    subtotal: z.number().optional(),
    items: z
      .array(
        z.object({
          description: z.string(),
          quantity: z.number().optional(),
          unitPrice: z.number().optional(),
          total: z.number(),
        }),
      )
      .optional(),
  }),
})

export async function POST(request: NextRequest) {
  try {
    const { emailContent, emailSubject, emailSender, userId } = await request.json()

    if (!emailContent || !userId) {
      return NextResponse.json({ error: "Email content and user ID are required" }, { status: 400 })
    }

    const { object } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: invoiceExtractionSchema,
      prompt: `
        Extract invoice information from this email:
        
        Subject: ${emailSubject}
        Sender: ${emailSender}
        Content: ${emailContent}
        
        Extract:
        - Vendor/company name
        - Total amount and currency
        - Invoice number (if available)
        - Invoice date and due date
        - Appropriate category
        - Description of services/products
        - Line items if available
        - Your confidence level (0-1)
        
        If this doesn't appear to be an invoice email, set confidence to 0.
        For currency, use standard codes (USD, INR, EUR, etc.).
        For dates, use YYYY-MM-DD format.
      `,
    })

    // Log the parsing attempt
    await sql`
      INSERT INTO email_parsing_logs (
        user_id, email_subject, email_sender, parsed_data, confidence_score
      )
      VALUES (
        ${userId}, ${emailSubject}, ${emailSender}, 
        ${JSON.stringify(object)}, ${object.confidence}
      )
    `

    // If confidence is high enough, create the invoice
    let createdInvoice = null
    if (object.confidence >= 0.7) {
      const invoice = await sql`
        INSERT INTO invoices (
          user_id, vendor, amount, currency, invoice_number,
          invoice_date, category, description, status
        )
        VALUES (
          ${userId}, ${object.vendor}, ${object.amount}, ${object.currency},
          ${object.invoiceNumber || "EMAIL-" + Date.now()}, ${object.invoiceDate},
          ${object.category}, ${object.description}, 'pending'
        )
        RETURNING *
      `

      createdInvoice = invoice[0]

      // Update the log with the created invoice ID
      await sql`
        UPDATE email_parsing_logs 
        SET created_invoice_id = ${createdInvoice.id}
        WHERE user_id = ${userId} 
          AND email_subject = ${emailSubject}
          AND created_at = (
            SELECT MAX(created_at) FROM email_parsing_logs 
            WHERE user_id = ${userId} AND email_subject = ${emailSubject}
          )
      `
    }

    return NextResponse.json({
      success: true,
      extracted: object,
      invoiceCreated: !!createdInvoice,
      invoice: createdInvoice,
    })
  } catch (error) {
    console.error("Email parsing error:", error)
    return NextResponse.json({ error: "Failed to parse email" }, { status: 500 })
  }
}
