import { type NextRequest, NextResponse } from "next/server"
import { createPaymentOrder, createPaymentRecord } from "@/lib/payment"
import { formatAmountForRazorpay } from "@/lib/razorpay"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    const { amount, currency = "INR", userId, payment_method, upi_id, bank_account, gst_details, metadata: requestMetadata } = await request.json()
    const invoiceId = requestMetadata?.invoice_id ? parseInt(requestMetadata.invoice_id) : undefined
    const subscriptionId = requestMetadata?.subscription_id ? parseInt(requestMetadata.subscription_id) : undefined

    // Validate required fields
    if (!amount || !userId) {
      return NextResponse.json({ error: "Amount and userId are required" }, { status: 400 })
    }

    if (!invoiceId && !subscriptionId) {
      return NextResponse.json({ error: "Either invoiceId or subscriptionId is required" }, { status: 400 })
    }

    try {
      // Verify user exists
      const userResult = await sql`SELECT id FROM users WHERE id = ${userId} LIMIT 1`
      if (userResult.length === 0) {
        console.error(`User not found with ID: ${userId}`)
        return NextResponse.json({ error: "User not found. Please ensure you are logged in." }, { status: 404 })
      }
    } catch (error) {
      console.error('Database error while verifying user:', error)
      return NextResponse.json({ error: "Database error while verifying user" }, { status: 500 })
    }

    // Convert amount to paise for Razorpay
    const amountInPaise = formatAmountForRazorpay(amount)

    // Prepare metadata for payment order
    const orderMetadata: Record<string, string> = {
      user_id: userId.toString(),
      payment_method: payment_method || 'card',
    }

    if (invoiceId) {
      orderMetadata.invoice_id = invoiceId.toString()
    }

    if (subscriptionId) {
      orderMetadata.subscription_id = subscriptionId.toString()
    }

    if (upi_id) {
      orderMetadata.upi_id = upi_id
    }

    if (bank_account) {
      orderMetadata.bank_account = JSON.stringify(bank_account)
    }

    if (gst_details) {
      orderMetadata.gst_details = JSON.stringify(gst_details)
    }

    // Create Razorpay order with Indian payment details
    const order = await createPaymentOrder({
      amount: amountInPaise,
      currency,
      metadata: orderMetadata,
      payment_method,
      upi_id,
      bank_account,
      gst_details,
    })

    // Create payment record in database with original amount (not in paise)
    const paymentRecord = await createPaymentRecord(userId, amount, currency, order.id, invoiceId, subscriptionId)

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      paymentRecordId: paymentRecord.id,
      upi_qr_code: order.qr_code,
      payment_link: order.payment_link,
    })
  } catch (error) {
    console.error("❌ Detailed error in create-payment-order:", {
      error,
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    })
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : "Failed to create payment order",
      details: error instanceof Error ? error.stack : undefined
    }, { status: 500 })
  }
}
