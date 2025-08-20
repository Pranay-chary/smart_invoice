import { type NextRequest, NextResponse } from "next/server"
import { getPaymentRecord } from "@/lib/payment"
import { createRazorpayOrder } from "@/lib/razorpay"
import { generateUPILink, validateUPIId, validateIFSC } from "@/lib/payment"

export async function POST(request: NextRequest) {
  try {
    const { orderId, paymentMethod, upiId, bankDetails } = await request.json()

    // Validate required fields
    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 })
    }

    // Get payment record
    const paymentRecord = await getPaymentRecord(orderId)
    if (!paymentRecord) {
      return NextResponse.json({ error: "Payment record not found" }, { status: 404 })
    }

    // Initialize payment based on method
    switch (paymentMethod) {
      case "upi": {
        if (upiId && !validateUPIId(upiId)) {
          return NextResponse.json({ error: "Invalid UPI ID" }, { status: 400 })
        }

        // Generate UPI QR code and payment link
        const upiLink = generateUPILink(
          paymentRecord.amount,
          upiId || process.env.DEFAULT_UPI_ID!,
          `Payment for order ${orderId}`
        )

        // Initialize UPI payment
        const order = await createRazorpayOrder({
          amount: paymentRecord.amount,
          currency: paymentRecord.currency,
          receipt: orderId,
          payment_capture: true,
          method: "upi",
          notes: {
            upi_id: upiId,
            upi_link: upiLink,
            user_id: paymentRecord.user_id.toString(),
          },
        })

        return NextResponse.json({
          qr_code: order.qr_code,
          payment_link: order.payment_link,
          upi_link: upiLink,
        })
      }

      case "netbanking": {
        if (bankDetails && !validateIFSC(bankDetails.ifsc_code)) {
          return NextResponse.json({ error: "Invalid IFSC code" }, { status: 400 })
        }

        // Initialize netbanking payment
        const order = await createRazorpayOrder({
          amount: paymentRecord.amount,
          currency: paymentRecord.currency,
          receipt: orderId,
          payment_capture: true,
          method: "netbanking",
          notes: bankDetails ? {
            bank_name: bankDetails.bank_name,
            branch_name: bankDetails.branch_name,
            ifsc_code: bankDetails.ifsc_code,
            user_id: paymentRecord.user_id.toString(),
          } : undefined,
        })

        return NextResponse.json({
          payment_link: order.payment_link,
        })
      }

      case "card": {
        // Initialize card payment
        const order = await createRazorpayOrder({
          amount: paymentRecord.amount,
          currency: paymentRecord.currency,
          receipt: orderId,
          payment_capture: true,
          method: "card",
          notes: {
            user_id: paymentRecord.user_id.toString(),
          },
        })

        return NextResponse.json({
          payment_link: order.payment_link,
        })
      }

      case "wallet": {
        // Initialize wallet payment
        const order = await createRazorpayOrder({
          amount: paymentRecord.amount,
          currency: paymentRecord.currency,
          receipt: orderId,
          payment_capture: true,
          method: "card",
          notes: {
            user_id: paymentRecord.user_id.toString(),
            payment_type: "wallet",
          },
        })

        return NextResponse.json({
          payment_link: order.payment_link,
        })
      }

      default:
        return NextResponse.json(
          { error: "Unsupported payment method" },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error("Error initializing payment:", error)
    return NextResponse.json(
      { error: "Failed to initialize payment" },
      { status: 500 }
    )
  }
}
