interface TaxBreakdown {
  subtotal: number
  cgst: number
  sgst: number
  igst: number
  total: number
  taxableAmount: number
  cessAmount?: number
  gstRate: number
  hsnCode?: string
  placeOfSupply?: string
}

export interface GSTCalculationParams {
  amount: number
  isInterState: boolean
  gstRate?: number
  hsnCode?: string
  placeOfSupply?: string
  isCompositionScheme?: boolean
  isReverseCharge?: boolean
  cessRate?: number
}

export function calculateGST(params: GSTCalculationParams): TaxBreakdown {
  const {
    amount,
    isInterState,
    gstRate = 0.18,
    hsnCode,
    placeOfSupply,
    isCompositionScheme = false,
    isReverseCharge = false,
    cessRate = 0
  } = params

  const subtotal = amount
  let cgst = 0
  let sgst = 0
  let igst = 0
  let cessAmount = 0

  // Handle composition scheme
  if (isCompositionScheme) {
    const compositionRate = 0.01 // 1% for manufacturers
    const tax = subtotal * compositionRate
    return {
      subtotal,
      cgst: tax / 2,
      sgst: tax / 2,
      igst: 0,
      total: subtotal + tax,
      taxableAmount: subtotal,
      gstRate: compositionRate,
      hsnCode,
      placeOfSupply
    }
  }

  // Calculate GST
  if (isInterState) {
    igst = subtotal * gstRate
  } else {
    const halfRate = gstRate / 2
    cgst = subtotal * halfRate
    sgst = subtotal * halfRate
  }

  // Calculate cess if applicable
  if (cessRate > 0) {
    cessAmount = subtotal * cessRate
  }

  const total = subtotal + cgst + sgst + igst + cessAmount

  return {
    subtotal,
    cgst,
    sgst,
    igst,
    total,
    taxableAmount: subtotal,
    cessAmount,
    gstRate,
    hsnCode,
    placeOfSupply
  }
}

export interface CurrencyFormatOptions {
  style?: 'currency' | 'decimal'
  showSymbol?: boolean
  showDecimals?: boolean
  compact?: boolean
}

export function formatIndianCurrency(amount: number, options: CurrencyFormatOptions = {}): string {
  const {
    style = 'currency',
    showSymbol = true,
    showDecimals = true,
    compact = false
  } = options

  const formatter = new Intl.NumberFormat('en-IN', {
    style: showSymbol ? 'currency' : 'decimal',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
    notation: compact ? 'compact' : 'standard',
    compactDisplay: 'short'
  })

  return formatter.format(amount)
}

export interface DateFormatOptions {
  format?: 'short' | 'long' | 'full'
  includeTime?: boolean
  includeWeekday?: boolean
}

export function formatIndianDate(date: string | Date, options: DateFormatOptions = {}): string {
  const {
    format = 'short',
    includeTime = false,
    includeWeekday = false
  } = options

  const dateObj = new Date(date)

  const formatOptions: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Kolkata'
  }

  if (format === 'short') {
    formatOptions.day = '2-digit'
    formatOptions.month = 'short'
    formatOptions.year = 'numeric'
  } else if (format === 'long') {
    formatOptions.day = '2-digit'
    formatOptions.month = 'long'
    formatOptions.year = 'numeric'
  } else {
    formatOptions.day = '2-digit'
    formatOptions.month = 'long'
    formatOptions.year = 'numeric'
    formatOptions.weekday = 'long'
  }

  if (includeTime) {
    formatOptions.hour = '2-digit'
    formatOptions.minute = '2-digit'
    formatOptions.hour12 = true
  }

  if (includeWeekday) {
    formatOptions.weekday = 'long'
  }

  return new Intl.DateTimeFormat('en-IN', formatOptions).format(dateObj)
}

export const indianBusinessTypes = [
  "Proprietorship",
  "Partnership",
  "Private Limited Company",
  "Public Limited Company",
  "Limited Liability Partnership (LLP)",
  "One Person Company (OPC)",
  "Hindu Undivided Family (HUF)"
]

export const indianPaymentMethods = [
  { id: "upi", name: "UPI", providers: ["Google Pay", "PhonePe", "Paytm", "BHIM"] },
  { id: "netbanking", name: "Net Banking" },
  { id: "card", name: "Card", types: ["Credit Card", "Debit Card", "RuPay"] },
  { id: "neft", name: "NEFT" },
  { id: "rtgs", name: "RTGS" },
  { id: "imps", name: "IMPS" },
  { id: "cash", name: "Cash" },
  { id: "cheque", name: "Cheque" }
]
