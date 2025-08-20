import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

export async function POST(request: NextRequest) {
  try {
    const { userId, message, type } = await request.json()

    if (!userId || !message) {
      return NextResponse.json({ error: "User ID and message are required" }, { status: 400 })
    }

    // Get user's WhatsApp preferences
    const preferences = await sql`
      SELECT whatsapp_enabled, whatsapp_number 
      FROM notification_preferences 
      WHERE user_id = ${userId}
    `

    if (!preferences[0]?.whatsapp_enabled || !preferences[0]?.whatsapp_number) {
      return NextResponse.json({ error: "WhatsApp notifications not enabled for this user" }, { status: 400 })
    }

    // In a real implementation, you would use Twilio WhatsApp API here
    // For now, we'll simulate the API call
    const whatsappResponse = await sendWhatsAppMessage(preferences[0].whatsapp_number, message, type)

    return NextResponse.json({
      success: true,
      messageId: whatsappResponse.messageId,
      status: whatsappResponse.status,
    })
  } catch (error) {
    console.error("WhatsApp notification error:", error)
    return NextResponse.json({ error: "Failed to send WhatsApp notification" }, { status: 500 })
  }
}

async function sendWhatsAppMessage(phoneNumber: string, message: string, type: string) {
  // Simulate Twilio WhatsApp API call
  // In production, you would use:
  /*
  const client = require('twilio')(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  const response = await client.messages.create({
    from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
    to: `whatsapp:${phoneNumber}`,
    body: message,
  });

  return {
    messageId: response.sid,
    status: response.status,
  };
  */

  // Simulation
  console.log(`WhatsApp message sent to ${phoneNumber}: ${message}`)
  return {
    messageId: `sim_${Date.now()}`,
    status: "sent",
  }
}
