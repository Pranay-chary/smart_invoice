import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import crypto from "crypto"
import { sendPasswordResetEmail } from "@/lib/email"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 })
    }

    // Find user
    const users = await sql`
      SELECT id, email, first_name, email_verified
      FROM users 
      WHERE email = ${email}
    `

    if (users.length === 0) {
      // Don't reveal if user exists or not for security
      return NextResponse.json({
        message: "If an account with that email exists, we've sent a password reset link.",
      })
    }

    const user = users[0]

    if (!user.email_verified) {
      return NextResponse.json({ message: "Please verify your email address first" }, { status: 400 })
    }

    // Generate password reset token
    const resetToken = crypto.randomBytes(32).toString("hex")
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now

    // Update user with reset token
    await sql`
      UPDATE users 
      SET 
        password_reset_token = ${resetToken},
        password_reset_expires = ${resetExpires.toISOString()}
      WHERE id = ${user.id}
    `

    // Send password reset email
    try {
      await sendPasswordResetEmail(email, resetToken, user.first_name)
      return NextResponse.json({
        message: "If an account with that email exists, we've sent a password reset link.",
      })
    } catch (emailError) {
      console.error("Failed to send password reset email:", emailError)
      return NextResponse.json({ message: "Failed to send password reset email" }, { status: 500 })
    }
  } catch (error) {
    console.error("Forgot password error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
