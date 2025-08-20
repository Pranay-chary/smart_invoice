import { type NextRequest, NextResponse } from "next/server"
import { getUserPaymentHistory } from "@/lib/payment"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const payments = await getUserPaymentHistory(Number.parseInt(userId))

    return NextResponse.json({ payments })
  } catch (error) {
    console.error("Error fetching payment history:", error)
    return NextResponse.json({ error: "Failed to fetch payment history" }, { status: 500 })
  }
}
