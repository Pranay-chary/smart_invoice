import Razorpay from "razorpay"

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set in environment variables")
}

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

export const formatAmountForRazorpay = (amount: number): number => {
  // Razorpay expects amounts in paise (smallest currency unit)
  // 1 INR = 100 paise
  return Math.round(amount * 100)
}

export const formatAmountFromRazorpay = (amount: number): number => {
  // Convert paise back to rupees
  return amount / 100
}

export interface RazorpayOrderOptions {
  amount: number
  currency?: string
  receipt?: string
  notes?: Record<string, string>
  method?: 'upi' | 'netbanking' | 'card' | 'emandate' | 'nach'
  payment_capture?: boolean
}

export interface RazorpayOrder {
  id: string
  entity: string
  amount: number
  amount_paid: number
  amount_due: number
  currency: string
  receipt: string
  status: string
  attempts: number
  notes: Record<string, string | number>
  created_at: number
  qr_code?: string
  payment_link?: string
}

export const createRazorpayOrder = async (options: RazorpayOrderOptions): Promise<RazorpayOrder> => {
  try {
    const { amount, currency = "INR", receipt, notes, method, payment_capture } = options

    const order = await razorpay.orders.create({
      amount: amount, // Amount should already be in paise
      currency: currency.toUpperCase(),
      receipt: receipt || `receipt_${Date.now()}`,
      notes: notes || {},
      method: method,
      payment_capture: payment_capture ?? true,
    })

    // Generate QR code and payment link for UPI
    if (method === 'upi' && notes?.upi_id) {
      const qrCode = await razorpay.qrCode.create({
        type: 'upi_qr',
        name: `Payment for ${receipt}`,
        usage: 'single_use',
        fixed_amount: true,
        payment_amount: formatAmountForRazorpay(amount),
        description: `UPI payment for ${receipt}`,
        customer_id: notes.user_id,
        close_by: Math.floor(Date.now() / 1000) + 24 * 60 * 60, // 24 hours
        notes: notes,
      })

      const paymentLink = await razorpay.paymentLink.create({
        amount: formatAmountForRazorpay(amount),
        currency: currency.toUpperCase(),
        accept_partial: false,
        description: `Payment for ${receipt}`,
        customer: {
          name: notes.user_name,
          email: notes.user_email,
          contact: notes.user_phone,
        },
        notify: {
          sms: true,
          email: true,
        },
        reminder_enable: true,
        notes: notes,
        callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/callback`,
        callback_method: 'get',
      })

      const enhancedOrder: RazorpayOrder = {
        id: order.id,
        entity: order.entity,
        amount: Number(order.amount),
        amount_paid: Number(order.amount_paid),
        amount_due: Number(order.amount_due),
        currency: order.currency || 'INR',
        receipt: order.receipt || '',
        status: order.status,
        attempts: Number(order.attempts),
        notes: Object.entries(order.notes || {}).reduce((acc, [key, value]) => {
        acc[key] = value === null ? '' : String(value)
        return acc
      }, {} as Record<string, string | number>),
        created_at: Number(order.created_at),
        qr_code: qrCode.image_url,
        payment_link: paymentLink.short_url,
      }

      return enhancedOrder
    }

    return {
      id: order.id,
      entity: order.entity,
      amount: Number(order.amount),
      amount_paid: Number(order.amount_paid),
      amount_due: Number(order.amount_due),
      currency: order.currency || 'INR',
      receipt: order.receipt || '',
      status: order.status,
      attempts: Number(order.attempts),
      notes: Object.entries(order.notes || {}).reduce((acc, [key, value]) => {
        acc[key] = value === null ? '' : String(value)
        return acc
      }, {} as Record<string, string | number>),
      created_at: Number(order.created_at),
    }
  } catch (error) {
    console.error("Error creating Razorpay order:", error)
    throw new Error("Failed to create payment order")
  }
}

export const verifyRazorpayPayment = (
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
): boolean => {
  try {
    const crypto = require("crypto")
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex")

    return expectedSignature === razorpaySignature
  } catch (error) {
    console.error("Error verifying Razorpay payment:", error)
    return false
  }
}
