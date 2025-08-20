import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      bankName,
      accountType,
      accountNumber,
      accountHolder,
      ifscCode,
      branchName,
      mobileNumber,
      upiId,
      userId,
    } = body

    // Validate required fields
    if (!bankName || !accountType || !accountNumber || !accountHolder || !ifscCode || !mobileNumber) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      )
    }

    // Validate IFSC code format (AAAA0123456)
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/
    if (!ifscRegex.test(ifscCode)) {
      return NextResponse.json(
        { message: "Invalid IFSC code format" },
        { status: 400 }
      )
    }

    // Validate mobile number (10 digits)
    const mobileRegex = /^[6-9]\\d{9}$/
    if (!mobileRegex.test(mobileNumber)) {
      return NextResponse.json(
        { message: "Invalid mobile number format" },
        { status: 400 }
      )
    }

    // Validate UPI ID format if provided
    if (upiId) {
      const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/
      if (!upiRegex.test(upiId)) {
        return NextResponse.json(
          { message: "Invalid UPI ID format" },
          { status: 400 }
        )
      }
    }

    // Create new bank account with a unique account_id
    const account = await prisma.bank_accounts.create({
      data: {
        account_id: `IND_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        bank_name: bankName,
        account_type: accountType,
        account_name: accountHolder,
        account_holder: accountHolder,
        account_number: accountNumber,
        ifsc_code: ifscCode.toUpperCase(),
        branch_name: branchName,
        mobile_number: mobileNumber,
        upi_id: upiId,
        status: "active",
        balance: 0,
        user_id: userId,
      },
    })

    return NextResponse.json(
      { message: "Bank account connected successfully", account },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error connecting bank account:", error)
    return NextResponse.json(
      { message: "Failed to connect bank account" },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json(
        { message: "User ID is required" },
        { status: 400 }
      )
    }

    const accounts = await prisma.bank_accounts.findMany({
      where: {
        user_id: parseInt(userId),
      },
      orderBy: {
        created_at: "desc",
      },
    })

    return NextResponse.json({ accounts })
  } catch (error) {
    console.error("Error fetching bank accounts:", error)
    return NextResponse.json(
      { message: "Failed to fetch bank accounts" },
      { status: 500 }
    )
  }
}
