import { testEmailConfiguration } from "@/lib/email-smtp"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const result = await testEmailConfiguration()

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Email configuration test successful",
        details: result,
        timestamp: new Date().toISOString(),
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "Email configuration test failed",
          timestamp: new Date().toISOString(),
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Email test error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Email configuration test failed",
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ success: false, message: "Email address is required" }, { status: 400 })
    }

    // Import the sendVerificationEmail function for testing
    const { sendVerificationEmail } = await import("@/lib/email-smtp")

    const result = await sendVerificationEmail(email, "test-token-123", "Test User")

    return NextResponse.json({
      success: true,
      message: "Test verification email sent successfully",
      details: result,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Test email send error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to send test email",
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
