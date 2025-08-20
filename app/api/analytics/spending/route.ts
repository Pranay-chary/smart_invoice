import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    // Get monthly spending
    const monthlySpending = await prisma.invoices.groupBy({
      by: ["invoice_date"],
      _sum: {
        amount: true,
      },
      orderBy: {
        invoice_date: "desc",
      },
      take: 12,
    })

    // Get category-wise spending
    const categorySpending = await prisma.invoices.groupBy({
      by: ["category"],
      _sum: {
        amount: true,
      },
      orderBy: {
        _sum: {
          amount: "desc",
        },
      },
      take: 5,
    })

    const categories = categorySpending.map((item: any) => ({
      category: item.category,
      total: item._sum?.amount || 0,
    }))

    return NextResponse.json({
      monthly: monthlySpending.map((item) => ({
        month: item.invoice_date ? new Date(item.invoice_date).toLocaleDateString("en-IN", {
          month: "long",
          year: "numeric",
        }) : "Unknown",
        amount: item._sum?.amount || 0,
      })),
      categories,
    })
  } catch (error) {
    console.error("Analytics error:", error)
    return NextResponse.json(
      { error: "Failed to fetch analytics data" },
      { status: 500 }
    )
  }
}
