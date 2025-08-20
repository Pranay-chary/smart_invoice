import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import crypto from "crypto"
import { sendVerificationEmail } from "@/lib/email"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 })
    }

    // Find user
    const users = await sql`
      SELECT id, email, email_verified, first_name
      FROM users 
      WHERE email = ${email}
    `

    if (users.length === 0) {
      return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    const user = users[0]

    if (user.email_verified) {
      return NextResponse.json({ message: "Email is already verified" }, { status: 400 })
    }

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString("hex")

    // Update user with new token
    await sql`
      UPDATE users 
      SET email_verification_token = ${verificationToken}
      WHERE id = ${user.id}
    `

    // Send verification email
    try {
      await sendVerificationEmail(email, verificationToken, user.first_name)
      return NextResponse.json({
        message: "Verification email sent successfully",
      })
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError)
      return NextResponse.json({ message: "Failed to send verification email" }, { status: 500 })
    }
  } catch (error) {
    console.error("Resend verification error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
