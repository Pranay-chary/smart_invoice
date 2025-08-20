"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { Shield, Globe, Bell, Webhook, Download } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    defaultCurrency: "USD",
    twoFactorEnabled: false,
    emailNotifications: true,
    webhookUrl: "",
  })
  const [qrCode, setQrCode] = useState("")
  const [twoFactorToken, setTwoFactorToken] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const setup2FA = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/auth/2fa/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: 1 }),
      })

      const data = await response.json()
      if (response.ok) {
        setQrCode(data.qrCode)
        toast({ title: "Success", description: "Scan the QR code with your authenticator app" })
      } else {
        toast({ title: "Error", description: data.message, variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to setup 2FA", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const verify2FA = async () => {
    if (!twoFactorToken) {
      toast({ title: "Error", description: "Please enter the verification code", variant: "destructive" })
      return
    }

    try {
      const response = await fetch("/api/auth/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: 1, token: twoFactorToken }),
      })

      const data = await response.json()
      if (response.ok) {
        setSettings((prev) => ({ ...prev, twoFactorEnabled: true }))
        setQrCode("")
        setTwoFactorToken("")
        toast({ title: "Success", description: "Two-factor authentication enabled!" })
      } else {
        toast({ title: "Error", description: data.message, variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to verify 2FA", variant: "destructive" })
    }
  }

  const exportData = async (format: string) => {
    try {
      const response = await fetch("/api/reports/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: 1,
          format,
          dateRange: {
            start: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            end: new Date().toISOString().split("T")[0],
          },
        }),
      })

      if (format === "csv") {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `invoices-${Date.now()}.csv`
        a.click()
        window.URL.revokeObjectURL(url)
      } else {
        const data = await response.json()
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `invoices-${Date.now()}.json`
        a.click()
        window.URL.revokeObjectURL(url)
      }

      toast({ title: "Success", description: "Data exported successfully!" })
    } catch (error) {
      toast({ title: "Error", description: "Failed to export data", variant: "destructive" })
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-gray-600">Manage your account preferences and security settings</p>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
            <TabsTrigger value="export">Export</TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  General Settings
                </CardTitle>
                <CardDescription>Configure your basic account preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currency">Default Currency</Label>
                  <Select
                    value={settings.defaultCurrency}
                    onValueChange={(value) => setSettings((prev) => ({ ...prev, defaultCurrency: value }))}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      <SelectItem value="JPY">JPY - Japanese Yen</SelectItem>
                      <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                      <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button>Save Changes</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security Settings
                </CardTitle>
                <CardDescription>Manage your account security and authentication</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Two-Factor Authentication</h3>
                    <p className="text-sm text-gray-600">Add an extra layer of security to your account</p>
                  </div>
                  <Switch
                    checked={settings.twoFactorEnabled}
                    onCheckedChange={(checked) => {
                      if (checked && !settings.twoFactorEnabled) {
                        setup2FA()
                      }
                    }}
                  />
                </div>

                {qrCode && (
                  <div className="space-y-4 p-4 border rounded-lg">
                    <h4 className="font-medium">Setup Two-Factor Authentication</h4>
                    <div className="flex flex-col items-center space-y-4">
                      <img src={qrCode || "/placeholder.svg"} alt="2FA QR Code" className="w-48 h-48" />
                      <p className="text-sm text-gray-600 text-center">
                        Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                      </p>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter verification code"
                          value={twoFactorToken}
                          onChange={(e) => setTwoFactorToken(e.target.value)}
                          className="w-48"
                        />
                        <Button onClick={verify2FA}>Verify</Button>
                      </div>
                    </div>
                  </div>
                )}

                {settings.twoFactorEnabled && (
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span className="text-green-800 font-medium">Two-factor authentication is enabled</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notification Settings
                </CardTitle>
                <CardDescription>Configure how you receive notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Email Notifications</h3>
                    <p className="text-sm text-gray-600">Receive email alerts for important events</p>
                  </div>
                  <Switch
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, emailNotifications: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Payment Reminders</h3>
                    <p className="text-sm text-gray-600">Get notified before subscription payments</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium">Weekly Reports</h3>
                    <p className="text-sm text-gray-600">Receive weekly expense summaries</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <Button>Save Preferences</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="integrations">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Webhook className="h-5 w-5" />
                  Integrations & Webhooks
                </CardTitle>
                <CardDescription>Connect external services and configure webhooks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="webhook">Webhook URL</Label>
                  <Input
                    id="webhook"
                    placeholder="https://your-app.com/webhook"
                    value={settings.webhookUrl}
                    onChange={(e) => setSettings((prev) => ({ ...prev, webhookUrl: e.target.value }))}
                  />
                  <p className="text-sm text-gray-600">
                    Receive real-time notifications when invoices are processed or subscriptions are updated
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Webhook Events</Label>
                  <div className="space-y-2">
                    {["invoice.processed", "subscription.created", "subscription.updated", "payment.reminder"].map(
                      (event) => (
                        <div key={event} className="flex items-center space-x-2">
                          <input type="checkbox" id={event} defaultChecked />
                          <label htmlFor={event} className="text-sm">
                            {event}
                          </label>
                        </div>
                      ),
                    )}
                  </div>
                </div>

                <Button>Save Webhook Settings</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Export Data
                </CardTitle>
                <CardDescription>Download your data in various formats</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Export as CSV</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Download all your invoice data in CSV format for spreadsheet analysis
                    </p>
                    <Button onClick={() => exportData("csv")} variant="outline" className="w-full">
                      Download CSV
                    </Button>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Export as JSON</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Download structured data in JSON format for programmatic use
                    </p>
                    <Button onClick={() => exportData("json")} variant="outline" className="w-full">
                      Download JSON
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h4 className="font-medium text-yellow-900 mb-2">Data Export Information</h4>
                  <ul className="text-sm text-yellow-800 space-y-1">
                    <li>• Exports include all invoices and subscription data</li>
                    <li>• Personal information is included for account recovery</li>
                    <li>• Files are generated in real-time and not stored on our servers</li>
                    <li>• Large datasets may take a few moments to process</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
