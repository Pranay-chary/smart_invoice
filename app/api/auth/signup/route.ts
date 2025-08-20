import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { neon } from "@neondatabase/serverless"
import crypto from "crypto"
import { sendVerificationEmail } from "@/lib/email-smtp"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    const { firstName, lastName, email, password } = await request.json()

    // Validate input
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({ message: "All fields are required" }, { status: 400 })
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ message: "Invalid email format" }, { status: 400 })
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json({ message: "Password must be at least 8 characters long" }, { status: 400 })
    }

    // Check if user already exists
    const existingUsers = await sql`
      SELECT id FROM users WHERE email = ${email}
    `

    if (existingUsers.length > 0) {
      return NextResponse.json({ message: "User with this email already exists" }, { status: 409 })
    }

    // Hash password
    const saltRounds = 12
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString("hex")

    // Create user
    const newUsers = await sql`
      INSERT INTO users (
        first_name, 
        last_name, 
        email, 
        password_hash, 
        email_verification_token,
        created_at
      )
      VALUES (
        ${firstName}, 
        ${lastName}, 
        ${email}, 
        ${passwordHash}, 
        ${verificationToken},
        NOW()
      )
      RETURNING id, email, first_name, last_name
    `

    const newUser = newUsers[0]

    // Send verification email
    try {
      console.log('🚀 Attempting to send verification email...');
      console.log('📧 Email details:', { 
        to: email,
        token: verificationToken,
        name: firstName,
        smtpConfig: {
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT,
          user: process.env.SMTP_USER,
          secure: process.env.SMTP_SECURE,
          from: process.env.SMTP_FROM
        }
      });
      
      await sendVerificationEmail(email, verificationToken, firstName)
      console.log('✅ Verification email sent successfully!');
    } catch (emailError) {
      console.error('❌ Failed to send verification email:', emailError)
      if (emailError instanceof Error) {
        console.error('Error details:', {
          name: emailError.name,
          message: emailError.message,
          stack: emailError.stack
        });
      }
      // Don't fail the registration if email fails, but log it
      // In production, you might want to queue this for retry
    }

    return NextResponse.json(
      {
        message: "Account created successfully. Please check your email to verify your account.",
        user: {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.first_name,
          lastName: newUser.last_name,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Sign up error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
