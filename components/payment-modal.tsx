"use client"

import React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { QRCodeSVG } from "qrcode.react"
import { Copy, ExternalLink } from "lucide-react"

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  qrCode?: string
  paymentLink?: string
  amount: number
  currency: string
  upiId?: string
}

export function PaymentModal({
  isOpen,
  onClose,
  qrCode,
  paymentLink,
  amount,
  currency,
  upiId,
}: PaymentModalProps) {
  const [copied, setCopied] = React.useState(false)

  const handleCopyUPI = () => {
    if (upiId) {
      navigator.clipboard.writeText(upiId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleOpenPaymentLink = () => {
    if (paymentLink) {
      window.open(paymentLink, "_blank")
    }
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
    }).format(amount)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Your Payment</DialogTitle>
          <DialogDescription>
            Amount to pay: {formatCurrency(amount, currency)}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center space-y-4 py-4">
          {qrCode && (
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <QRCodeSVG value={qrCode} size={200} />
            </div>
          )}
          {upiId && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">UPI ID: {upiId}</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={handleCopyUPI}
              >
                <Copy className="h-4 w-4" />
                <span className="sr-only">Copy UPI ID</span>
              </Button>
              {copied && (
                <span className="text-xs text-green-600">Copied!</span>
              )}
            </div>
          )}
          {paymentLink && (
            <Button
              variant="outline"
              onClick={handleOpenPaymentLink}
              className="w-full"
            >
              Open Payment Link
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
