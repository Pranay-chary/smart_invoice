import { type NextRequest, NextResponse } from "next/server"
import { generateObject } from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"

const categorizationSchema = z.object({
  category: z.enum([
    "technology",
    "entertainment",
    "utilities",
    "food",
    "transportation",
    "healthcare",
    "education",
    "office_supplies",
    "marketing",
    "legal",
    "insurance",
    "rent",
    "other",
  ]),
  subcategory: z.string(),
  confidence: z.number().min(0).max(1),
  reasoning: z.string(),
  tags: z.array(z.string()),
})

export async function POST(request: NextRequest) {
  try {
    const { vendor, description, amount } = await request.json()

    if (!vendor || !description) {
      return NextResponse.json({ error: "Vendor and description are required" }, { status: 400 })
    }

    const { object } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: categorizationSchema,
      prompt: `
        Analyze this expense and categorize it:
        
        Vendor: ${vendor}
        Description: ${description}
        Amount: ${amount}
        
        Provide the most appropriate category, subcategory, confidence level (0-1), 
        reasoning for your choice, and relevant tags.
        
        Consider common business expenses and be specific with subcategories.
      `,
    })

    return NextResponse.json({
      success: true,
      categorization: object,
    })
  } catch (error) {
    console.error("AI categorization error:", error)
    return NextResponse.json({ error: "Failed to categorize expense" }, { status: 500 })
  }
}
