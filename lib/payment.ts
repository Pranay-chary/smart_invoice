import { createRazorpayOrder } from "./razorpay"
import { sendPaymentConfirmationEmail } from "./email"
import { neon } from "@neondatabase/serverless" 

const sql = neon(process.env.DATABASE_URL!)

// Map Razorpay status to our status
const mapRazorpayStatus = (status?: string): PaymentOrder['status'] => {
  switch (status?.toLowerCase()) {
    case 'created':
    case 'authorized':
    case 'processing':
      return 'pending'
    case 'paid':
    case 'captured':
    case 'processed':
    case 'completed':
      return 'paid'
    case 'failed':
    case 'expired':
    case 'declined':
      return 'failed'
    case 'cancelled':
    case 'refunded':
    case 'disputed':
      return 'canceled'
    default:
      return 'pending'
  }
}

export const generateUPILink = (amount: number, upiId: string, description: string): string => {
  const upiUrl = new URL('upi://pay')
  upiUrl.searchParams.append('pa', upiId)
  upiUrl.searchParams.append('pn', 'Smart Invoice')
  upiUrl.searchParams.append('am', amount.toString())
  upiUrl.searchParams.append('cu', 'INR')
  upiUrl.searchParams.append('tn', description)
  return upiUrl.toString()
}

export const validateUPIId = (upiId: string): boolean => {
  const upiRegex = /^[\w.-]+@[\w.-]+$/
  return upiRegex.test(upiId)
}

export const validateIFSC = (ifsc: string): boolean => {
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/
  return ifscRegex.test(ifsc)
}

export interface PaymentOrder {
  id: string
  amount: number
  currency: string
  status: 'created' | 'pending' | 'paid' | 'failed' | 'canceled'
  receipt: string
  upi_id?: string
  bank_account?: {
    account_number: string
    ifsc_code: string
    bank_name: string
    branch_name: string
  }
  qr_code?: string
  payment_link?: string
}

export interface PaymentRecord {
  id: number
  invoice_id?: number
  subscription_id?: number
  user_id: number
  amount: number
  currency: string
  razorpay_order_id: string
  razorpay_payment_id?: string
  status: "pending" | "paid" | "failed" | "canceled"
  payment_method?: string
  created_at: string
  updated_at: string
  upi_id?: string
  upi_qr_code?: string
  bank_details?: {
    account_number: string
    ifsc_code: string
    bank_name: string
    branch_name: string
  }
  gst_details?: {
    gstin: string
    place_of_supply: string
    cgst?: number
    sgst?: number
    igst?: number
  }
}

export interface CreatePaymentOrderOptions {
  amount: number
  currency?: string
  metadata?: Record<string, string>
  payment_method?: 'upi' | 'netbanking' | 'card' | 'wallet' | 'bank_transfer'
  upi_id?: string
  bank_account?: {
    account_number: string
    ifsc_code: string
    bank_name: string
    branch_name: string
  }
  gst_details?: {
    gstin: string
    place_of_supply: string
    cgst?: number
    sgst?: number
    igst?: number
  }
}

export const createPaymentOrder = async ({
  amount,
  currency = "INR",
  metadata = {},
  payment_method,
  upi_id,
  bank_account,
  gst_details
}: CreatePaymentOrderOptions): Promise<PaymentOrder> => {
  try {
    // Validate amount
    if (!amount || amount <= 0) {
      throw new Error("Invalid payment amount")
    }

    // Validate currency
    const supportedCurrencies = ["INR", "USD", "EUR", "GBP"]
    const upperCurrency = currency.toUpperCase()
    if (!supportedCurrencies.includes(upperCurrency)) {
      throw new Error(`Unsupported currency: ${currency}. Supported currencies: ${supportedCurrencies.join(", ")}`)
    }

    const receipt = `receipt_${Date.now()}_${Math.random().toString(36).substring(7)}`
    const order = await createRazorpayOrder({
      amount,
      currency: upperCurrency,
      receipt,
      notes: metadata,
      method: payment_method,
      payment_capture: true
    })

    if (!order?.id) {
      throw new Error("Invalid order response from payment gateway")
    }

    return {
      id: order.id,
      amount: typeof order.amount === 'number' ? order.amount / 100 : amount,
      currency: order.currency || currency.toUpperCase(),
      status: mapRazorpayStatus(order.status),
      receipt: order.receipt || `receipt_${Date.now()}`,
      upi_id: upi_id,
      bank_account: bank_account,
      qr_code: order.qr_code,
      payment_link: order.payment_link,
    }
  } catch (error) {
    console.error("❌ Error creating payment order:", error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error("Failed to create payment order")
  }
}

export const createPaymentRecord = async (
  userId: number,
  amount: number,
  currency: string,
  razorpayOrderId: string,
  invoiceId?: number,
  subscriptionId?: number,
): Promise<PaymentRecord> => {
  try {
    const result = await sql`
      INSERT INTO payments (
        user_id, 
        invoice_id, 
        subscription_id, 
        amount, 
        currency, 
        razorpay_order_id, 
        status,
        created_at,
        updated_at
      )
      VALUES (
        ${userId}, 
        ${invoiceId || null}, 
        ${subscriptionId || null}, 
        ${amount}, 
        ${currency}, 
        ${razorpayOrderId}, 
        'pending',
        NOW(),
        NOW()
      )
      RETURNING *
    `

    return result[0] as PaymentRecord
  } catch (error) {
    console.error("Error creating payment record:", error)
    throw new Error("Failed to create payment record")
  }
}

export const updatePaymentRecord = async (
  razorpayOrderId: string,
  status: PaymentRecord["status"],
  razorpayPaymentId?: string,
  paymentMethod?: string,
): Promise<PaymentRecord | null> => {
  try {
    const result = await sql`
      UPDATE payments 
      SET 
        status = ${status},
        razorpay_payment_id = ${razorpayPaymentId || null},
        payment_method = ${paymentMethod || null},
        updated_at = NOW()
      WHERE razorpay_order_id = ${razorpayOrderId}
      RETURNING *
    `

    return (result[0] as PaymentRecord) || null
  } catch (error) {
    console.error("Error updating payment record:", error)
    throw new Error("Failed to update payment record")
  }
}

export const updateInvoiceStatus = async (invoiceId: number, status: string): Promise<void> => {
  try {
    await sql`
      UPDATE invoices 
      SET 
        status = ${status},
        updated_at = NOW()
      WHERE id = ${invoiceId}
    `
  } catch (error) {
    console.error("Error updating invoice status:", error)
    throw new Error("Failed to update invoice status")
  }
}

export const updateSubscriptionStatus = async (
  subscriptionId: number,
  status: string,
  updateNextPayment: boolean = true
): Promise<void> => {
  try {
    // Get subscription details to calculate next payment date
    const subscription = await sql`
      SELECT frequency, next_payment
      FROM subscriptions
      WHERE id = ${subscriptionId}
      LIMIT 1
    `

    if (subscription.length === 0) {
      throw new Error('Subscription not found')
    }

    let nextPaymentDate = new Date(subscription[0].next_payment)

    // Calculate next payment date based on frequency
    if (updateNextPayment) {
      switch (subscription[0].frequency.toLowerCase()) {
        case 'monthly':
          nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1)
          break
        case 'quarterly':
          nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 3)
          break
        case 'yearly':
          nextPaymentDate.setFullYear(nextPaymentDate.getFullYear() + 1)
          break
        case 'weekly':
          nextPaymentDate.setDate(nextPaymentDate.getDate() + 7)
          break
        default:
          nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1) // Default to monthly
      }
    }

    // Update subscription status and next payment date
    await sql`
      UPDATE subscriptions 
      SET 
        status = ${status},
        next_payment = ${nextPaymentDate.toISOString()},
        updated_at = NOW()
      WHERE id = ${subscriptionId}
    `

    console.log(`✅ Updated subscription ${subscriptionId} status to ${status} with next payment on ${nextPaymentDate.toISOString()}`)
  } catch (error) {
    console.error("❌ Error updating subscription status:", error)
    throw new Error("Failed to update subscription status")
  }
}

export const getPaymentRecord = async (razorpayOrderId: string): Promise<PaymentRecord | null> => {
  try {
    const result = await sql`
      SELECT * FROM payments 
      WHERE razorpay_order_id = ${razorpayOrderId}
      LIMIT 1
    `

    return (result[0] as PaymentRecord) || null
  } catch (error) {
    console.error("Error getting payment record:", error)
    return null
  }
}

export const getUserPaymentHistory = async (userId: number): Promise<PaymentRecord[]> => {
  try {
    const result = await sql`
      SELECT p.*, i.vendor as invoice_vendor, s.name as subscription_name
      FROM payments p
      LEFT JOIN invoices i ON p.invoice_id = i.id
      LEFT JOIN subscriptions s ON p.subscription_id = s.id
      WHERE p.user_id = ${userId}
      ORDER BY p.created_at DESC
    `

    return result as PaymentRecord[]
  } catch (error) {
    console.error("Error getting user payment history:", error)
    return []
  }
}

export const processSuccessfulPayment = async (
  razorpayOrderId: string,
  razorpayPaymentId: string,
  paymentMethod: string,
): Promise<void> => {
  try {
    const paymentRecord = await getPaymentRecord(razorpayOrderId)
    if (!paymentRecord) {
      throw new Error("Payment record not found")
    }

    // Update payment record
    await updatePaymentRecord(razorpayOrderId, "paid", razorpayPaymentId, paymentMethod)

    // Update invoice or subscription status
    if (paymentRecord.invoice_id) {
      await updateInvoiceStatus(paymentRecord.invoice_id, "paid")

      // Get invoice details for email
      const invoiceResult = await sql`
        SELECT i.*, u.email, u.first_name 
        FROM invoices i 
        JOIN users u ON i.user_id = u.id 
        WHERE i.id = ${paymentRecord.invoice_id}
      `

      if (invoiceResult[0]) {
        const invoice = invoiceResult[0]
        await sendPaymentConfirmationEmail(invoice.email, invoice.first_name, {
          type: "invoice",
          vendor: invoice.vendor,
          amount: paymentRecord.amount,
          currency: paymentRecord.currency,
          paymentMethod: paymentMethod,
          transactionId: razorpayPaymentId,
        })
      }
    }

    if (paymentRecord.subscription_id) {
      await updateSubscriptionStatus(paymentRecord.subscription_id, "active", true)

      // Get subscription details for email
      const subscriptionResult = await sql`
        SELECT s.*, u.email, u.first_name 
        FROM subscriptions s 
        JOIN users u ON s.user_id = u.id 
        WHERE s.id = ${paymentRecord.subscription_id}
      `

      if (subscriptionResult[0]) {
        const subscription = subscriptionResult[0]
        await sendPaymentConfirmationEmail(subscription.email, subscription.first_name, {
          type: "subscription",
          vendor: subscription.name,
          amount: paymentRecord.amount,
          currency: paymentRecord.currency,
          paymentMethod: paymentMethod,
          transactionId: razorpayPaymentId,
        })
      }
    }

    console.log("✅ Payment processed successfully:", razorpayPaymentId)
  } catch (error) {
    console.error("❌ Error processing successful payment:", error)
    throw error
  }
}
