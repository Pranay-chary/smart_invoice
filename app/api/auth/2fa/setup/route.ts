import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import speakeasy from "speakeasy"
import QRCode from "qrcode"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json()

    if (!userId) {
      return NextResponse.json({ message: "User ID required" }, { status: 400 })
    }

    // Generate secret
    const secret = speakeasy.generateSecret({
      name: "Smart Invoice Manager",
      account: `user-${userId}`,
      issuer: "Smart Invoice Manager",
    })

    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!)

    // Save secret to database (not enabled yet)
    await sql`
      INSERT INTO user_settings (user_id, two_factor_secret, two_factor_enabled)
      VALUES (${userId}, ${secret.base32}, false)
      ON CONFLICT (user_id) 
      DO UPDATE SET two_factor_secret = ${secret.base32}, two_factor_enabled = false
    `

    return NextResponse.json({
      secret: secret.base32,
      qrCode: qrCodeUrl,
      manualEntryKey: secret.base32,
    })
  } catch (error) {
    console.error("2FA setup error:", error)
    return NextResponse.json({ message: "2FA setup failed" }, { status: 500 })
  }
}
