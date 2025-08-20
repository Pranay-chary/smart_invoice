import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import speakeasy from "speakeasy"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    const { userId, token } = await request.json()

    if (!userId || !token) {
      return NextResponse.json({ message: "User ID and token required" }, { status: 400 })
    }

    // Get user's 2FA secret
    const userSettings = await sql`
      SELECT two_factor_secret FROM user_settings 
      WHERE user_id = ${userId}
    `

    if (!userSettings[0]?.two_factor_secret) {
      return NextResponse.json({ message: "2FA not set up" }, { status: 400 })
    }

    // Verify token
    const verified = speakeasy.totp.verify({
      secret: userSettings[0].two_factor_secret,
      encoding: "base32",
      token: token,
      window: 2,
    })

    if (verified) {
      // Enable 2FA
      await sql`
        UPDATE user_settings 
        SET two_factor_enabled = true 
        WHERE user_id = ${userId}
      `

      return NextResponse.json({ message: "2FA enabled successfully" })
    } else {
      return NextResponse.json({ message: "Invalid token" }, { status: 400 })
    }
  } catch (error) {
    console.error("2FA verification error:", error)
    return NextResponse.json({ message: "2FA verification failed" }, { status: 500 })
  }
}
