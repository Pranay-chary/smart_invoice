import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const skip = (page - 1) * limit

    const invoices = await prisma.invoices.findMany({
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        vendor: true,
        category: true,
      },
    })

    const total = await prisma.invoice.count()

    return NextResponse.json({
      invoices,
      total,
      page,
      limit,
    })
  } catch (error) {
    console.error("Invoice fetch error:", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    
    const invoice = await prisma.invoice.create({
      data: {
        vendorId: body.vendorId,
        categoryId: body.categoryId,
        amount: body.amount,
        invoiceDate: new Date(body.invoiceDate),
        dueDate: new Date(body.dueDate),
        status: body.status || 'pending',
        gst: {
          create: {
            cgst: body.gst.cgst,
            sgst: body.gst.sgst,
            igst: body.gst.igst,
          },
        },
        invoice_date: body.invoice_date,
        vendor: body.vendor,
        invoice_number: body.invoice_number,
        description: body.description,
        extracted_data: body.extracted_data || null,
      },
      include: {
        vendor: true,
        category: true,
      },
    })

    return NextResponse.json(invoice)
  } catch (error) {
    console.error("Invoice creation error:", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
