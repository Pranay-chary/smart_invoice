"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { ArrowRightLeft, TrendingUp, Globe, Calculator } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"

interface ConversionResult {
  originalAmount: number
  convertedAmount: number
  fromCurrency: string
  toCurrency: string
  exchangeRate: number
  timestamp: string
}

export default function CurrencyPage() {
  const [amount, setAmount] = useState("")
  const [fromCurrency, setFromCurrency] = useState("USD")
  const [toCurrency, setToCurrency] = useState("EUR")
  const [result, setResult] = useState<ConversionResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({})
  const { toast } = useToast()

  const currencies = [
    { code: "USD", name: "US Dollar", symbol: "$" },
    { code: "EUR", name: "Euro", symbol: "€" },
    { code: "GBP", name: "British Pound", symbol: "£" },
    { code: "JPY", name: "Japanese Yen", symbol: "¥" },
    { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
    { code: "AUD", name: "Australian Dollar", symbol: "A$" },
    { code: "CHF", name: "Swiss Franc", symbol: "CHF" },
    { code: "CNY", name: "Chinese Yuan", symbol: "¥" },
    { code: "INR", name: "Indian Rupee", symbol: "₹" },
  ]

  useEffect(() => {
    // Mock exchange rates - in production, fetch from a real API
    setExchangeRates({
      USD: 1,
      EUR: 0.85,
      GBP: 0.73,
      JPY: 110,
      CAD: 1.25,
      AUD: 1.35,
      CHF: 0.92,
      CNY: 6.45,
      INR: 74.5,
    })
  }, [])

  const convertCurrency = async () => {
    if (!amount || Number.parseFloat(amount) <= 0) {
      toast({ title: "Error", description: "Please enter a valid amount", variant: "destructive" })
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/currency/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number.parseFloat(amount),
          fromCurrency,
          toCurrency,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setResult(data)
        toast({ title: "Success", description: "Currency converted successfully!" })
      } else {
        toast({ title: "Error", description: data.message, variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to convert currency", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const swapCurrencies = () => {
    const temp = fromCurrency
    setFromCurrency(toCurrency)
    setToCurrency(temp)
    setResult(null)
  }

  const getCurrencySymbol = (code: string) => {
    return currencies.find((c) => c.code === code)?.symbol || code
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Currency Converter</h1>
          <p className="text-gray-600">Convert between different currencies with real-time exchange rates</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Converter */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Currency Converter
              </CardTitle>
              <CardDescription>Convert amounts between different currencies</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>From</Label>
                  <Select value={fromCurrency} onValueChange={setFromCurrency}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.code} - {currency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>To</Label>
                  <Select value={toCurrency} onValueChange={setToCurrency}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.code} - {currency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={convertCurrency} disabled={loading} className="flex-1">
                  {loading ? "Converting..." : "Convert"}
                </Button>
                <Button variant="outline" onClick={swapCurrencies}>
                  <ArrowRightLeft className="h-4 w-4" />
                </Button>
              </div>

              {result && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Conversion Result</p>
                    <p className="text-2xl font-bold text-blue-900">
                      {getCurrencySymbol(result.fromCurrency)}
                      {result.originalAmount} = {getCurrencySymbol(result.toCurrency)}
                      {result.convertedAmount}
                    </p>
                    <p className="text-sm text-gray-600">
                      Exchange Rate: 1 {result.fromCurrency} = {result.exchangeRate.toFixed(4)} {result.toCurrency}
                    </p>
                    <p className="text-xs text-gray-500">Updated: {new Date(result.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Exchange Rates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Current Exchange Rates
              </CardTitle>
              <CardDescription>Live exchange rates (base: USD)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {currencies
                  .filter((c) => c.code !== "USD")
                  .map((currency) => (
                    <div key={currency.code} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{currency.code}</p>
                        <p className="text-sm text-gray-600">{currency.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{exchangeRates[currency.code]?.toFixed(4) || "N/A"}</p>
                        <p className="text-sm text-green-600 flex items-center">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          +0.12%
                        </p>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 text-center">
                  Exchange rates are updated every 15 minutes. Rates shown are for reference only.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Popular Conversions */}
        <Card>
          <CardHeader>
            <CardTitle>Popular Conversions</CardTitle>
            <CardDescription>Quick access to commonly used currency pairs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { from: "USD", to: "EUR", rate: 0.85 },
                { from: "USD", to: "GBP", rate: 0.73 },
                { from: "EUR", to: "GBP", rate: 0.86 },
                { from: "USD", to: "JPY", rate: 110 },
                { from: "GBP", to: "USD", rate: 1.37 },
                { from: "EUR", to: "USD", rate: 1.18 },
              ].map((conversion, index) => (
                <div
                  key={index}
                  className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => {
                    setFromCurrency(conversion.from)
                    setToCurrency(conversion.to)
                    setAmount("1")
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">
                      {conversion.from} → {conversion.to}
                    </span>
                    <span className="text-sm text-gray-600">{conversion.rate}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
