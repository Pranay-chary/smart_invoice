import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { neon } from "@neondatabase/serverless"
import jwt from "jsonwebtoken"

const sql = neon(process.env.DATABASE_URL!)

function createJWT(payload: Record<string, any>, secret: string, expiresIn: string): string {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured')
  }
  
  try {
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: expiresIn,
      algorithm: 'HS256'
    })
    return token
  } catch (error) {
    console.error('JWT signing error:', error)
    throw new Error('Failed to create authentication token')
  }
}

export async function POST(request: NextRequest) {
  console.log('🔐 Processing signin request...')
  try {
    console.log('📧 Validating credentials...')
    const { email, password, rememberMe } = await request.json()

    // Validate input
    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are required" }, { status: 400 })
    }

    console.log('🔍 Looking up user in database...')
    const users = await sql`
      SELECT id, email, password_hash, first_name, last_name, email_verified, is_active
      FROM users 
      WHERE email = ${email}
    `

    if (users.length === 0) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 })
    }

    const user = users[0]

    // Check if email is verified
    if (!user.email_verified) {
      return NextResponse.json({ message: "Please verify your email before signing in" }, { status: 401 })
    }

    // Check if account is active
    if (!user.is_active) {
      return NextResponse.json({ message: "Your account has been deactivated" }, { status: 401 })
    }

    console.log('🔑 Verifying password...')
    const isValidPassword = await bcrypt.compare(password, user.password_hash)
    if (!isValidPassword) {
      return NextResponse.json({ message: "Invalid email or password" }, { status: 401 })
    }

    // Update last login
    await sql`
      UPDATE users 
      SET last_login = NOW() 
      WHERE id = ${user.id}
    `

    console.log('🎟️ Generating JWT token...')
    const tokenExpiry = rememberMe ? "30d" : "24h"
    const token = createJWT(
      {
        userId: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
      },
      process.env.JWT_SECRET!,
      tokenExpiry
    )
    
    console.log('✅ Signin successful for user:', email)

    return NextResponse.json({
      message: "Sign in successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
      },
    })
  } catch (error) {
    console.error("❌ Sign in error:", error)
    const errorMessage = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json({ message: errorMessage }, { status: 500 })
  }
}
