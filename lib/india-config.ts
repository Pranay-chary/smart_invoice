export const indiaConfig = {
  currency: {
    code: "INR",
    symbol: "₹",
    locale: "en-IN",
    numberFormat: {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      useGrouping: true,
    }
  },
  tax: {
    name: "GST",
    types: [
      { name: "CGST", rate: 0.09 },
      { name: "SGST", rate: 0.09 },
      { name: "IGST", rate: 0.18 },
    ],
    slabs: [
      { rate: 0, description: "GST 0% (Essential goods)" },
      { rate: 0.05, description: "GST 5% (Basic necessities)" },
      { rate: 0.12, description: "GST 12% (Standard goods)" },
      { rate: 0.18, description: "GST 18% (Standard services)" },
      { rate: 0.28, description: "GST 28% (Luxury items)" }
    ],
    defaultRate: 0.18,
    exemptionLimit: 2000000, // 20 Lakhs
    compositionLimit: 15000000, // 1.5 Crore
  },
  dateFormat: {
    short: "dd/MM/yyyy",
    long: "dd MMMM yyyy",
    display: "en-IN",
  },
  states: [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
    "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
  ],
  businessTypes: [
    { type: "Proprietorship", code: "PROP" },
    { type: "Partnership", code: "PART" },
    { type: "Private Limited Company", code: "PVT" },
    { type: "Public Limited Company", code: "PUB" },
    { type: "Limited Liability Partnership", code: "LLP" },
    { type: "One Person Company", code: "OPC" },
    { type: "Hindu Undivided Family", code: "HUF" },
    { type: "Trust", code: "TRST" },
    { type: "Society", code: "SCTY" },
    { type: "Non-Profit Organization", code: "NPO" }
  ],
  industryTypes: [
    { code: "MFG", name: "Manufacturing" },
    { code: "SERV", name: "Services" },
    { code: "TRADE", name: "Trading" },
    { code: "RETAIL", name: "Retail" },
    { code: "TECH", name: "Technology" },
    { code: "EDU", name: "Education" },
    { code: "HEALTH", name: "Healthcare" },
    { code: "FIN", name: "Financial Services" },
    { code: "CONST", name: "Construction" },
    { code: "AGRI", name: "Agriculture" }
  ],
  paymentModes: [
    { mode: "UPI", code: "UPI", instant: true },
    { mode: "NEFT", code: "NEFT", instant: false },
    { mode: "RTGS", code: "RTGS", instant: true },
    { mode: "IMPS", code: "IMPS", instant: true },
    { mode: "Net Banking", code: "NETB", instant: true },
    { mode: "Credit Card", code: "CC", instant: true },
    { mode: "Debit Card", code: "DC", instant: true },
    { mode: "Cash", code: "CASH", instant: true },
    { mode: "Cheque", code: "CHQ", instant: false },
    { mode: "Bank Transfer", code: "BNKT", instant: false }
  ],
  bankTypes: [
    { code: "PSB", name: "Public Sector Bank" },
    { code: "PVB", name: "Private Sector Bank" },
    { code: "FBK", name: "Foreign Bank" },
    { code: "RRB", name: "Regional Rural Bank" },
    { code: "COOP", name: "Cooperative Bank" },
    { code: "SFB", name: "Small Finance Bank" },
    { code: "PMB", name: "Payments Bank" }
  ],
  documentTypes: [
    { type: "PAN Card", code: "PAN", required: true },
    { type: "Aadhaar Card", code: "AADHAAR", required: true },
    { type: "GST Registration", code: "GSTIN", required: true },
    { type: "Business Registration", code: "BIZREG", required: true },
    { type: "Bank Account Proof", code: "BANK", required: true },
    { type: "Address Proof", code: "ADDR", required: true },
    { type: "Identity Proof", code: "ID", required: true },
    { type: "Partnership Deed", code: "DEED", required: false },
    { type: "MoA & AoA", code: "MOA", required: false },
    { type: "Trade License", code: "TRADE", required: false }
  ]
}
