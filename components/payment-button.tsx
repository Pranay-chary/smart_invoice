"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { formatAmountFromRazorpay } from "@/lib/razorpay"
import { CreditCard, Loader2 } from "lucide-react"
import { PaymentModal } from "@/components/payment-modal"

interface PaymentButtonProps {
  amount: number
  currency?: string
  invoiceId?: number
  subscriptionId?: number
  userId: number
  onSuccess?: () => void
  onError?: (error: string) => void
  disabled?: boolean
  className?: string
  paymentMethod?: 'upi' | 'netbanking' | 'card' | 'wallet' | 'bank_transfer'
  upiId?: string
  bankAccount?: {
    accountNumber: string
    ifscCode: string
    bankName: string
    branchName: string
  }
  gstDetails?: {
    gstin: string
    placeOfSupply: string
    cgst?: number
    sgst?: number
    igst?: number
  }
}

declare global {
  interface Window {
    Razorpay: any
  }
}

export function PaymentButton({
  amount,
  currency = "INR",
  invoiceId,
  subscriptionId,
  userId,
  onSuccess,
  onError,
  disabled = false,
  className = "",
  paymentMethod = "card",
  upiId,
  bankAccount,
  gstDetails,
}: PaymentButtonProps) {
  const [loading, setLoading] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentDetails, setPaymentDetails] = useState<{
    qrCode?: string
    paymentLink?: string
    amount: number
    currency: string
    upiId?: string
  } | null>(null)
  const { toast } = useToast()

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
    }).format(amount)
  }

  const handlePayment = async () => {
    try {
      setLoading(true)

      // Create payment order with Indian payment details
      const orderResponse = await fetch("/api/create-payment-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          currency,
          userId, // Add userId at root level
          payment_method: paymentMethod,
          upi_id: upiId,
          bank_account: bankAccount,
          gst_details: gstDetails,
          metadata: {
            invoice_id: invoiceId?.toString(),
            subscription_id: subscriptionId?.toString(),
          },
        }),
      })

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json()
        console.error('❌ Payment order creation failed:', errorData)
        setLoading(false)
        onError?.(errorData.error || 'Failed to create payment order')
        return
      }

      const order = await orderResponse.json()

      // For UPI payments, show QR code or payment link
      if (paymentMethod === 'upi' && (order.qr_code || order.payment_link)) {
        setLoading(false)
        setPaymentDetails({
          qrCode: order.qr_code,
          paymentLink: order.payment_link,
          amount: order.amount,
          currency: order.currency,
          upiId: upiId,
        })
        setShowPaymentModal(true)
        return
      }

      // For net banking or wallet payments, redirect to payment link
      if ((paymentMethod === 'netbanking' || paymentMethod === 'wallet') && order.payment_link) {
        window.location.href = order.payment_link
        return
      }

      // For card payments or if no specific handling is needed,
      // initialize Razorpay checkout

      // Get Razorpay key ID from environment variable
      const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
      if (!keyId) {
        throw new Error("Razorpay key ID not found")
      }

      const orderId = order.id
      const orderAmount = order.amount

      // Load Razorpay script if not already loaded
      if (!window.Razorpay) {
        const script = document.createElement("script")
        script.src = "https://checkout.razorpay.com/v1/checkout.js"
        script.async = true
        document.body.appendChild(script)

        await new Promise((resolve, reject) => {
          script.onload = resolve
          script.onerror = reject
        })
      }

      // Configure Razorpay options
      const options = {
        key: keyId,
        amount: orderAmount, // Already in paise from the server
        currency: currency,
        name: "Smart Invoice Manager",
        description: invoiceId ? `Invoice Payment` : `Subscription Payment`,
        order_id: orderId,
        handler: async (response: any) => {
          try {
            // Verify payment on server
            const verifyResponse = await fetch("/api/verify-payment", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            })

            if (!verifyResponse.ok) {
              const error = await verifyResponse.json()
              throw new Error(error.error || "Payment verification failed")
            }

            const result = await verifyResponse.json()

            toast({
              title: "Payment Successful!",
              description: invoiceId
                ? "Invoice has been marked as paid."
                : "Subscription has been renewed successfully.",
            })

            onSuccess?.()
          } catch (error) {
            console.error("Payment verification error:", error)
            toast({
              title: "Payment Verification Failed",
              description: "Please contact support if amount was deducted.",
              variant: "destructive",
            })
            onError?.("Payment verification failed")
          }
        },
        prefill: {
          name: window.localStorage.getItem("userName") || "User",
          email: window.localStorage.getItem("userEmail") || "user@example.com",
        },
        theme: {
          color: "#3B82F6",
        },
        modal: {
          ondismiss: () => {
            toast({
              title: "Payment Cancelled",
              description: "Payment was cancelled by user.",
              variant: "destructive",
            })
            onError?.("Payment cancelled")
          },
        },
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error) {
      console.error("Payment error:", error)
      toast({
        title: "Payment Failed",
        description: "Failed to initiate payment. Please try again.",
        variant: "destructive",
      })
      onError?.("Payment initiation failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Button
            onClick={() => {
              paymentMethod = "upi"
              handlePayment()
            }}
            disabled={disabled || loading}
            className="flex-1"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                UPI {formatCurrency(amount, currency)}
              </>
            )}
          </Button>
          <Button
            onClick={() => {
              paymentMethod = "netbanking"
              handlePayment()
            }}
            disabled={disabled || loading}
            className="flex-1"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Net Banking {formatCurrency(amount, currency)}
              </>
            )}
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => {
              paymentMethod = "card"
              handlePayment()
            }}
            disabled={disabled || loading}
            className="flex-1"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Card {formatCurrency(amount, currency)}
              </>
            )}
          </Button>
          <Button
            onClick={() => {
              paymentMethod = "wallet"
              handlePayment()
            }}
            disabled={disabled || loading}
            className="flex-1"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Wallet {formatCurrency(amount, currency)}
              </>
            )}
          </Button>
        </div>

        {paymentDetails && (
          <PaymentModal
            isOpen={showPaymentModal}
            onClose={() => {
              setShowPaymentModal(false)
              setPaymentDetails(null)
            }}
            qrCode={paymentDetails.qrCode}
            paymentLink={paymentDetails.paymentLink}
            amount={paymentDetails.amount}
            currency={paymentDetails.currency}
            upiId={paymentDetails.upiId}
          />
        )}
      </div>
    </div>
  )
}
