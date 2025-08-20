import { type NextRequest, NextResponse } from "next/server"
import { generateObject } from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"

const qrDataSchema = z.object({
  type: z.enum(["upi", "invoice", "payment", "url", "text", "unknown"]),
  extractedData: z.object({
    vendor: z.string().optional(),
    amount: z.number().optional(),
    currency: z.string().optional(),
    reference: z.string().optional(),
    upiId: z.string().optional(),
    url: z.string().optional(),
    description: z.string().optional(),
  }),
  confidence: z.number().min(0).max(1),
  isInvoiceRelated: z.boolean(),
})

export async function POST(request: NextRequest) {
  try {
    const { qrData, imageData } = await request.json()

    if (!qrData) {
      return NextResponse.json({ error: "QR data is required" }, { status: 400 })
    }

    const { object } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: qrDataSchema,
      prompt: `
        Analyze this QR code data and extract relevant information:
        
        QR Data: ${qrData}
        
        Determine:
        1. Type of QR code (UPI payment, invoice, URL, etc.)
        2. Extract relevant data like vendor, amount, UPI ID, reference
        3. Whether this is invoice/payment related
        4. Your confidence in the extraction
        
        For UPI QR codes, look for patterns like:
        - upi://pay?pa=...&pn=...&am=...
        - Vendor name (pn parameter)
        - Amount (am parameter)
        - UPI ID (pa parameter)
        
        For invoice QR codes, look for:
        - Invoice numbers
        - Vendor information
        - Payment amounts
        - Reference numbers
      `,
    })

    return NextResponse.json({
      success: true,
      analysis: object,
      rawData: qrData,
    })
  } catch (error) {
    console.error("QR scanner error:", error)
    return NextResponse.json({ error: "Failed to analyze QR code" }, { status: 500 })
  }
}
