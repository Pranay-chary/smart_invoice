import { OpenAI } from "openai"

const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export const analyzeInvoice = async (invoiceData: any) => {
  const prompt = `
  Analyze this invoice for tax implications:
  ${JSON.stringify(invoiceData, null, 2)}
  
  Provide insights on:
  1. GST classification
  2. Tax optimization opportunities
  3. Compliance suggestions
  `

  try {
    const completion = await openaiClient.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
    })

    return completion.choices[0].message.content
  } catch (error) {
    console.error("AI analysis error:", error)
    throw error
  }
}

export const categorizeExpenses = async (expenses: any[]) => {
  const prompt = `
  Categorize these expenses for tax purposes:
  ${JSON.stringify(expenses, null, 2)}
  
  Provide categories and justifications for each expense.
  `

  try {
    const completion = await openaiClient.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
    })

    return completion.choices[0].message.content
  } catch (error) {
    console.error("AI categorization error:", error)
    throw error
  }
}
