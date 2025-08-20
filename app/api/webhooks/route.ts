import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import crypto from "crypto"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    const { userId, url, events, secret } = await request.json()

    if (!userId || !url || !events?.length) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 })
    }

    // Generate secret if not provided
    const webhookSecret = secret || crypto.randomBytes(32).toString("hex")

    const webhook = await sql`
      INSERT INTO webhooks (user_id, url, events, secret, status)
      VALUES (${userId}, ${url}, ${events}, ${webhookSecret}, 'active')
      RETURNING *
    `

    return NextResponse.json({
      message: "Webhook created successfully",
      webhook: webhook[0],
    })
  } catch (error) {
    console.error("Webhook creation error:", error)
    return NextResponse.json({ message: "Failed to create webhook" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ message: "User ID required" }, { status: 400 })
    }

    const webhooks = await sql`
      SELECT * FROM webhooks 
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `

    return NextResponse.json({ webhooks })
  } catch (error) {
    console.error("Get webhooks error:", error)
    return NextResponse.json({ message: "Failed to fetch webhooks" }, { status: 500 })
  }
}

// Function to trigger webhooks (called from other parts of the app)
export async function triggerWebhook(userId: string, event: string, data: any) {
  try {
    const webhooks = await sql`
      SELECT * FROM webhooks 
      WHERE user_id = ${userId} 
      AND ${event} = ANY(events) 
      AND status = 'active'
    `

    for (const webhook of webhooks) {
      const payload = {
        event,
        data,
        timestamp: new Date().toISOString(),
        user_id: userId,
      }

      const signature = crypto.createHmac("sha256", webhook.secret).update(JSON.stringify(payload)).digest("hex")

      try {
        await fetch(webhook.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Webhook-Signature": `sha256=${signature}`,
          },
          body: JSON.stringify(payload),
        })

        // Update last triggered
        await sql`
          UPDATE webhooks 
          SET last_triggered = NOW() 
          WHERE id = ${webhook.id}
        `
      } catch (error) {
        console.error(`Failed to trigger webhook ${webhook.id}:`, error)
      }
    }
  } catch (error) {
    console.error("Webhook trigger error:", error)
  }
}
