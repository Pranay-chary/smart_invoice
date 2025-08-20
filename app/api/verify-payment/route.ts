import { type NextRequest, NextResponse } from "next/server"
import { verifyRazorpayPayment, processSuccessfulPayment } from "@/lib/payment"

export async function POST(request: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json()

    // Validate required fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Missing required payment verification data" }, { status: 400 })
    }

    // Verify payment signature
    const isValid = verifyRazorpayPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature)

    if (!isValid) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 })
    }

    // Process successful payment
    await processSuccessfulPayment(razorpay_order_id, razorpay_payment_id, "razorpay")

    return NextResponse.json({
      success: true,
      message: "Payment verified and processed successfully",
      paymentId: razorpay_payment_id,
    })
  } catch (error) {
    console.error("Error verifying payment:", error)
    return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 })
  }
}
