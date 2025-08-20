"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Palette, Upload, Eye, Save } from "lucide-react"

interface InvoiceTemplate {
  companyName: string
  companyLogo: string
  primaryColor: string
  secondaryColor: string
  fontFamily: string
  headerText: string
  footerText: string
  showLogo: boolean
  showCompanyDetails: boolean
  showPaymentTerms: boolean
  paymentTerms: string
  currency: string
  taxRate: number
}

export function InvoiceCustomizer() {
  const [template, setTemplate] = useState<InvoiceTemplate>({
    companyName: "Your Company Name",
    companyLogo: "",
    primaryColor: "#3B82F6",
    secondaryColor: "#1F2937",
    fontFamily: "Inter",
    headerText: "INVOICE",
    footerText: "Thank you for your business!",
    showLogo: true,
    showCompanyDetails: true,
    showPaymentTerms: true,
    paymentTerms: "Payment due within 30 days",
    currency: "INR",
    taxRate: 18,
  })

  const [previewMode, setPreviewMode] = useState(false)

  const handleSaveTemplate = async () => {
    try {
      // Save template to backend
      const response = await fetch("/api/invoice-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(template),
      })

      if (response.ok) {
        // Handle success
        console.log("Template saved successfully")
      }
    } catch (error) {
      console.error("Failed to save template:", error)
    }
  }

  const colorPresets = [
    { name: "Blue", primary: "#3B82F6", secondary: "#1F2937" },
    { name: "Green", primary: "#10B981", secondary: "#1F2937" },
    { name: "Purple", primary: "#8B5CF6", secondary: "#1F2937" },
    { name: "Red", primary: "#EF4444", secondary: "#1F2937" },
    { name: "Orange", primary: "#F59E0B", secondary: "#1F2937" },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Customization Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Palette className="h-5 w-5 mr-2" />
            Invoice Customization
          </CardTitle>
          <CardDescription>Customize your invoice template design and branding</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Company Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Company Information</h3>

            <div>
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                value={template.companyName}
                onChange={(e) => setTemplate({ ...template, companyName: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="companyLogo">Company Logo</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="companyLogo"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const url = URL.createObjectURL(file)
                      setTemplate({ ...template, companyLogo: url })
                    }
                  }}
                />
                <Button variant="outline" size="sm">
                  <Upload className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Colors */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Colors</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="primaryColor">Primary Color</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={template.primaryColor}
                    onChange={(e) => setTemplate({ ...template, primaryColor: e.target.value })}
                    className="w-16 h-10"
                  />
                  <Input
                    value={template.primaryColor}
                    onChange={(e) => setTemplate({ ...template, primaryColor: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="secondaryColor">Secondary Color</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="secondaryColor"
                    type="color"
                    value={template.secondaryColor}
                    onChange={(e) => setTemplate({ ...template, secondaryColor: e.target.value })}
                    className="w-16 h-10"
                  />
                  <Input
                    value={template.secondaryColor}
                    onChange={(e) => setTemplate({ ...template, secondaryColor: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div>
              <Label>Color Presets</Label>
              <div className="flex gap-2 mt-2">
                {colorPresets.map((preset) => (
                  <Button
                    key={preset.name}
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setTemplate({
                        ...template,
                        primaryColor: preset.primary,
                        secondaryColor: preset.secondary,
                      })
                    }
                    className="flex items-center gap-2"
                  >
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: preset.primary }} />
                    {preset.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Typography */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Typography</h3>

            <div>
              <Label htmlFor="fontFamily">Font Family</Label>
              <Select
                value={template.fontFamily}
                onValueChange={(value) => setTemplate({ ...template, fontFamily: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Inter">Inter</SelectItem>
                  <SelectItem value="Roboto">Roboto</SelectItem>
                  <SelectItem value="Open Sans">Open Sans</SelectItem>
                  <SelectItem value="Lato">Lato</SelectItem>
                  <SelectItem value="Montserrat">Montserrat</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="headerText">Header Text</Label>
              <Input
                id="headerText"
                value={template.headerText}
                onChange={(e) => setTemplate({ ...template, headerText: e.target.value })}
              />
            </div>
          </div>

          {/* Content Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Content Options</h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="showLogo">Show Company Logo</Label>
                <Switch
                  id="showLogo"
                  checked={template.showLogo}
                  onCheckedChange={(checked) => setTemplate({ ...template, showLogo: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showCompanyDetails">Show Company Details</Label>
                <Switch
                  id="showCompanyDetails"
                  checked={template.showCompanyDetails}
                  onCheckedChange={(checked) => setTemplate({ ...template, showCompanyDetails: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showPaymentTerms">Show Payment Terms</Label>
                <Switch
                  id="showPaymentTerms"
                  checked={template.showPaymentTerms}
                  onCheckedChange={(checked) => setTemplate({ ...template, showPaymentTerms: checked })}
                />
              </div>
            </div>

            {template.showPaymentTerms && (
              <div>
                <Label htmlFor="paymentTerms">Payment Terms</Label>
                <Textarea
                  id="paymentTerms"
                  value={template.paymentTerms}
                  onChange={(e) => setTemplate({ ...template, paymentTerms: e.target.value })}
                />
              </div>
            )}

            <div>
              <Label htmlFor="footerText">Footer Text</Label>
              <Textarea
                id="footerText"
                value={template.footerText}
                onChange={(e) => setTemplate({ ...template, footerText: e.target.value })}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button onClick={() => setPreviewMode(!previewMode)} variant="outline">
              <Eye className="h-4 w-4 mr-2" />
              {previewMode ? "Edit" : "Preview"}
            </Button>
            <Button onClick={handleSaveTemplate}>
              <Save className="h-4 w-4 mr-2" />
              Save Template
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preview Panel */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice Preview</CardTitle>
          <CardDescription>See how your customized invoice will look</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className="border rounded-lg p-6 bg-white min-h-[600px]"
            style={{
              fontFamily: template.fontFamily,
              color: template.secondaryColor,
            }}
          >
            {/* Invoice Header */}
            <div className="flex justify-between items-start mb-8">
              <div>
                {template.showLogo && template.companyLogo && (
                  <img src={template.companyLogo || "/placeholder.svg"} alt="Company Logo" className="h-16 mb-4" />
                )}
                {template.showCompanyDetails && (
                  <div>
                    <h1 className="text-2xl font-bold">{template.companyName}</h1>
                    <p className="text-sm text-gray-600">123 Business Street</p>
                    <p className="text-sm text-gray-600">City, State 12345</p>
                  </div>
                )}
              </div>
              <div className="text-right">
                <h2 className="text-3xl font-bold mb-2" style={{ color: template.primaryColor }}>
                  {template.headerText}
                </h2>
                <p className="text-sm text-gray-600">Invoice #INV-001</p>
                <p className="text-sm text-gray-600">Date: {new Date().toLocaleDateString()}</p>
              </div>
            </div>

            {/* Bill To */}
            <div className="mb-8">
              <h3 className="font-semibold mb-2" style={{ color: template.primaryColor }}>
                Bill To:
              </h3>
              <div>
                <p className="font-medium">Client Name</p>
                <p className="text-sm text-gray-600">Client Address</p>
                <p className="text-sm text-gray-600">City, State 12345</p>
              </div>
            </div>

            {/* Invoice Items */}
            <div className="mb-8">
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: template.primaryColor + "10" }}>
                    <th className="text-left p-3 font-semibold">Description</th>
                    <th className="text-right p-3 font-semibold">Qty</th>
                    <th className="text-right p-3 font-semibold">Rate</th>
                    <th className="text-right p-3 font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-3">Sample Service</td>
                    <td className="text-right p-3">1</td>
                    <td className="text-right p-3">{template.currency} 1,000</td>
                    <td className="text-right p-3">{template.currency} 1,000</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end mb-8">
              <div className="w-64">
                <div className="flex justify-between py-2">
                  <span>Subtotal:</span>
                  <span>{template.currency} 1,000</span>
                </div>
                <div className="flex justify-between py-2">
                  <span>Tax ({template.taxRate}%):</span>
                  <span>
                    {template.currency} {((1000 * template.taxRate) / 100).toFixed(2)}
                  </span>
                </div>
                <div
                  className="flex justify-between py-2 font-bold text-lg border-t"
                  style={{ color: template.primaryColor }}
                >
                  <span>Total:</span>
                  <span>
                    {template.currency} {(1000 + (1000 * template.taxRate) / 100).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Terms */}
            {template.showPaymentTerms && (
              <div className="mb-6">
                <h3 className="font-semibold mb-2" style={{ color: template.primaryColor }}>
                  Payment Terms:
                </h3>
                <p className="text-sm text-gray-600">{template.paymentTerms}</p>
              </div>
            )}

            {/* Footer */}
            <div className="text-center pt-6 border-t">
              <p className="text-sm text-gray-600">{template.footerText}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
