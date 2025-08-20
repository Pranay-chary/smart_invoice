import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

// Mock Plaid-style bank connection
export async function POST(request: NextRequest) {
  try {
    const { bankName, accountType, userId } = await request.json()

    if (!bankName || !accountType || !userId) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 })
    }

    // Simulate bank account data
    const mockAccount = {
      account_id: `acc_${Date.now()}`,
      account_name: `${bankName} ${accountType}`,
      account_type: accountType,
      balance: Math.random() * 10000 + 1000,
      currency: "USD",
      bank_name: bankName,
      last_synced: new Date().toISOString(),
      status: "active",
    }

    // Insert into database
    const result = await sql`
      INSERT INTO bank_accounts (
        user_id, account_id, account_name, account_type, 
        balance, currency, bank_name, last_synced, status
      ) VALUES (
        ${userId}, ${mockAccount.account_id}, ${mockAccount.account_name}, 
        ${mockAccount.account_type}, ${mockAccount.balance}, ${mockAccount.currency},
        ${mockAccount.bank_name}, ${mockAccount.last_synced}, ${mockAccount.status}
      ) RETURNING *
    `

    return NextResponse.json({
      message: "Bank account connected successfully",
      account: result[0],
    })
  } catch (error) {
    console.error("Bank connection error:", error)
    return NextResponse.json({ message: "Failed to connect bank account" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ message: "User ID required" }, { status: 400 })
    }

    const accounts = await sql`
      SELECT * FROM bank_accounts 
      WHERE user_id = ${userId} AND status = 'active'
      ORDER BY created_at DESC
    `

    return NextResponse.json({ accounts })
  } catch (error) {
    console.error("Get bank accounts error:", error)
    return NextResponse.json({ message: "Failed to fetch bank accounts" }, { status: 500 })
  }
}
