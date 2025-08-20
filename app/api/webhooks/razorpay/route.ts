import { type NextRequest, NextResponse } from "next/server"
import { processSuccessfulPayment, updatePaymentRecord } from "@/lib/payment"
import crypto from "crypto"

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get("x-razorpay-signature")

    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 })
    }

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(body)
      .digest("hex")

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const event = JSON.parse(body)

    switch (event.event) {
      case "payment.captured":
        const payment = event.payload.payment.entity
        await processSuccessfulPayment(payment.order_id, payment.id, payment.method)
        break

      case "payment.failed":
        const failedPayment = event.payload.payment.entity
        await updatePaymentRecord(failedPayment.order_id, "failed")
        break

      default:
        console.log("Unhandled webhook event:", event.event)
    }

    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
