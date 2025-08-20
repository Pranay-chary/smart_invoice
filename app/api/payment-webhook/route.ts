import { type NextRequest, NextResponse } from "next/server"
import { processSuccessfulPayment, getPaymentRecord, updatePaymentRecord, updateInvoiceStatus, updateSubscriptionStatus } from "@/lib/payment"
import crypto from "crypto"

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get("x-razorpay-signature")

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(body)
      .digest("hex")

    if (signature !== expectedSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const payload = JSON.parse(body)
    const { event, payload: eventPayload } = payload

    switch (event) {
      case "payment.captured": {
        const { order_id, payment_id, method } = eventPayload.payment.entity
        await processSuccessfulPayment(order_id, payment_id, method)
        break
      }

      case "payment.failed": {
        // Handle payment failure
        const { order_id } = eventPayload.payment.entity
        // Update payment status to failed
        await processFailedPayment(order_id)
        break
      }

      case "refund.processed": {
        // Handle refund
        const { order_id } = eventPayload.refund.entity
        // Update payment status to refunded
        await processRefund(order_id)
        break
      }
    }

    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Error processing webhook:", error)
    return NextResponse.json(
      { error: "Failed to process webhook" },
      { status: 500 }
    )
  }
}

async function processFailedPayment(orderId: string) {
  try {
    const paymentRecord = await getPaymentRecord(orderId)
    if (!paymentRecord) {
      throw new Error("Payment record not found")
    }

    // Update payment status
    await updatePaymentRecord(orderId, "failed")

    // Update invoice or subscription status
    if (paymentRecord.invoice_id) {
      await updateInvoiceStatus(paymentRecord.invoice_id, "payment_failed")
    }
    if (paymentRecord.subscription_id) {
      await updateSubscriptionStatus(paymentRecord.subscription_id, "payment_failed")
    }
  } catch (error) {
    console.error("Error processing failed payment:", error)
    throw error
  }
}

async function processRefund(orderId: string) {
  try {
    const paymentRecord = await getPaymentRecord(orderId)
    if (!paymentRecord) {
      throw new Error("Payment record not found")
    }

    // Update payment status
    await updatePaymentRecord(orderId, "canceled")

    // Update invoice or subscription status
    if (paymentRecord.invoice_id) {
      await updateInvoiceStatus(paymentRecord.invoice_id, "refunded")
    }
    if (paymentRecord.subscription_id) {
      await updateSubscriptionStatus(paymentRecord.subscription_id, "canceled")
    }
  } catch (error) {
    console.error("Error processing refund:", error)
    throw error
  }
}
