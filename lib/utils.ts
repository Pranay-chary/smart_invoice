import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export const indianBanks = [
  { name: "State Bank of India", code: "SBI" },
  { name: "HDFC Bank", code: "HDFC" },
  { name: "ICICI Bank", code: "ICICI" },
  { name: "Axis Bank", code: "AXIS" },
  { name: "Kotak Mahindra Bank", code: "KOTAK" },
  { name: "Bank of Baroda", code: "BOB" },
  { name: "Punjab National Bank", code: "PNB" },
  { name: "Union Bank of India", code: "UBI" },
  { name: "Canara Bank", code: "CANARA" },
  { name: "IndusInd Bank", code: "INDUSIND" },
] as const

export const indianCategories = [
  { label: "Technology", value: "technology" },
  { label: "Entertainment", value: "entertainment" },
  { label: "Utilities", value: "utilities" },
  { label: "Food & Dining", value: "food" },
  { label: "Healthcare", value: "healthcare" },
  { label: "Education", value: "education" },
  { label: "Transportation", value: "transportation" },
  { label: "Shopping", value: "shopping" },
  { label: "Insurance", value: "insurance" },
  { label: "Housing", value: "housing" },
  { label: "Investment", value: "investment" },
  { label: "Others", value: "others" },
] as const

export const indianSubscriptionProviders = [
  { name: "Netflix India", category: "entertainment" },
  { name: "Amazon Prime", category: "entertainment" },
  { name: "Hotstar Disney+", category: "entertainment" },
  { name: "Spotify India", category: "entertainment" },
  { name: "Jio Fiber", category: "utilities" },
  { name: "Airtel Broadband", category: "utilities" },
  { name: "Tata Play", category: "entertainment" },
  { name: "Cult.fit", category: "healthcare" },
  { name: "BYJU'S", category: "education" },
  { name: "Unacademy", category: "education" },
  { name: "Zomato Pro", category: "food" },
  { name: "Swiggy One", category: "food" },
  { name: "Times Prime", category: "lifestyle" },
  { name: "LinkedIn Premium", category: "professional" },
] as const

export const indianPaymentMethods = [
  { name: "UPI", providers: ["Google Pay", "PhonePe", "Paytm", "BHIM"] },
  { name: "Net Banking", providers: indianBanks.map(bank => bank.name) },
  { name: "Credit Card", providers: [] },
  { name: "Debit Card", providers: [] },
  { name: "EMI", providers: ["No-cost EMI", "Standard EMI"] },
] as const

// AI Analysis Categories for Indian context
export const analysisCategories = {
  spending: [
    "Essential vs Non-Essential",
    "Category-wise Breakdown",
    "Monthly Trends",
    "Seasonal Patterns",
  ],
  savings: [
    "Potential Tax Savings",
    "Investment Opportunities",
    "Emergency Fund Analysis",
    "Budget Optimization",
  ],
  subscriptions: [
    "Duplicate Subscriptions",
    "Usage Analysis",
    "Cost Optimization",
    "Better Plan Suggestions",
  ],
  taxes: [
    "GST Analysis",
    "Tax Deduction Opportunities",
    "Business Expense Categories",
    "Input Tax Credit",
  ],
} as const