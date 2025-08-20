import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { sendWelcomeEmail } from "@/lib/email"

const sql = neon(process.env.DATABASE_URL!)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get("token")

    if (!token) {
      return NextResponse.json({ message: "Verification token is required" }, { status: 400 })
    }

    // Find user with verification token
    const users = await sql`
      SELECT id, email, email_verified, first_name, last_name
      FROM users 
      WHERE email_verification_token = ${token}
    `

    if (users.length === 0) {
      return NextResponse.json({ message: "Invalid or expired verification token" }, { status: 400 })
    }

    const user = users[0]

    if (user.email_verified) {
      return NextResponse.json({ message: "Email already verified" }, { status: 400 })
    }

    // Update user as verified
    await sql`
      UPDATE users 
      SET 
        email_verified = true,
        email_verification_token = null,
        email_verified_at = NOW()
      WHERE id = ${user.id}
    `

    // Send welcome email
    try {
      await sendWelcomeEmail(user.email, user.first_name)
    } catch (emailError) {
      console.error("Failed to send welcome email:", emailError)
      // Don't fail the verification if welcome email fails
    }

    // Redirect to success page
    return NextResponse.redirect(new URL("/auth/verification-success", request.url))
  } catch (error) {
    console.error("Email verification error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
