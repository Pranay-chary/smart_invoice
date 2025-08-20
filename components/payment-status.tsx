"use client"

import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react"

interface PaymentStatusProps {
  status: "pending" | "paid" | "failed" | "canceled" | "overdue"
  className?: string
  paymentMethod?: "upi" | "netbanking" | "card" | "wallet" | "bank_transfer"
  upiId?: string
  upiQrCode?: string
  paymentLink?: string
  bankDetails?: {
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

export function PaymentStatus({
  status,
  className = "",
  paymentMethod,
  upiId,
  upiQrCode,
  paymentLink,
  bankDetails,
  gstDetails,
}: PaymentStatusProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case "paid":
        return {
          label: "Paid",
          icon: CheckCircle,
          className: "bg-green-100 text-green-800 border-green-200",
        }
      case "pending":
        return {
          label: paymentMethod === "upi" ? "Awaiting UPI Payment" :
            paymentMethod === "netbanking" ? "Awaiting Bank Transfer" :
            paymentMethod === "wallet" ? "Awaiting Wallet Payment" :
            "Pending",
          icon: Clock,
          className: "bg-yellow-100 text-yellow-800 border-yellow-200",
        }
      case "failed":
        return {
          label: "Failed",
          icon: XCircle,
          className: "bg-red-100 text-red-800 border-red-200",
        }
      case "canceled":
        return {
          label: "Canceled",
          icon: AlertCircle,
          className: "bg-gray-100 text-gray-800 border-gray-200",
        }
      case "overdue":
        return {
          label: "Overdue",
          icon: AlertCircle,
          className: "bg-orange-100 text-orange-800 border-orange-200",
        }
      default:
        return {
          label: "Unknown",
          icon: AlertCircle,
          className: "bg-gray-100 text-gray-800 border-gray-200",
        }
    }
  }

  const config = getStatusConfig(status)
  const Icon = config.icon

  return (
    <div className="space-y-4">
      <Badge
        variant="outline"
        className={`flex items-center gap-1.5 ${config.className} ${className}`}
      >
        <Icon className="h-3.5 w-3.5" />
        {config.label}
      </Badge>

      {status === "pending" && (
        <div className="space-y-4">
          {paymentMethod === "upi" && upiQrCode && (
            <div className="flex flex-col items-center gap-2">
              <img src={upiQrCode} alt="UPI QR Code" className="w-48 h-48" />
              {upiId && <p className="text-sm">UPI ID: {upiId}</p>}
            </div>
          )}

          {paymentMethod === "netbanking" && bankDetails && (
            <div className="space-y-2 text-sm">
              <p>Bank: {bankDetails.bankName}</p>
              <p>Branch: {bankDetails.branchName}</p>
              <p>Account Number: {bankDetails.accountNumber}</p>
              <p>IFSC Code: {bankDetails.ifscCode}</p>
            </div>
          )}

          {paymentLink && (
            <a
              href={paymentLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              Complete Payment
            </a>
          )}

          {gstDetails && (
            <div className="mt-4 space-y-2 text-sm">
              <p>GSTIN: {gstDetails.gstin}</p>
              <p>Place of Supply: {gstDetails.placeOfSupply}</p>
              {gstDetails.cgst && <p>CGST: {gstDetails.cgst}%</p>}
              {gstDetails.sgst && <p>SGST: {gstDetails.sgst}%</p>}
              {gstDetails.igst && <p>IGST: {gstDetails.igst}%</p>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
