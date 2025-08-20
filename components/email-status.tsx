"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Mail, CheckCircle, AlertCircle } from "lucide-react"

interface EmailStatusProps {
  email: string
  onResend?: () => void
}

export function EmailStatus({ email, onResend }: EmailStatusProps) {
  const [isResending, setIsResending] = useState(false)
  const [resendMessage, setResendMessage] = useState("")
  const [resendSuccess, setResendSuccess] = useState(false)

  const handleResend = async () => {
    setIsResending(true)
    setResendMessage("")

    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (response.ok) {
        setResendSuccess(true)
        setResendMessage("Verification email sent successfully!")
        onResend?.()
      } else {
        setResendSuccess(false)
        setResendMessage(data.message || "Failed to resend email")
      }
    } catch (error) {
      setResendSuccess(false)
      setResendMessage("Network error. Please try again.")
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="space-y-4">
      <Alert>
        <Mail className="h-4 w-4" />
        <AlertDescription>
          We've sent a verification email to <strong>{email}</strong>. Please check your inbox and spam folder.
        </AlertDescription>
      </Alert>

      {resendMessage && (
        <Alert variant={resendSuccess ? "default" : "destructive"}>
          {resendSuccess ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <AlertDescription>{resendMessage}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2">
        <Button variant="outline" onClick={handleResend} disabled={isResending} className="w-full">
          {isResending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Resending...
            </>
          ) : (
            "Resend Verification Email"
          )}
        </Button>

        <p className="text-xs text-gray-500 text-center">
          Didn't receive the email? Check your spam folder or try resending.
        </p>
      </div>
    </div>
  )
}
