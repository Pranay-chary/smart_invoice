"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Banknote, Plus, RefreshCw, CreditCard, AlertCircle } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { indianBanks } from "@/lib/utils"
import { Input } from "@/components/ui/input"

interface BankAccount {
  id: string
  account_id: string
  account_name: string
  account_type: string
  balance: number
  currency?: string
  bank_name: string
  last_synced: string
  status: string
}

interface IndianBankAccount {
  id: number
  account_id: string
  bank_name: string
  account_name: string
  account_type: string
  account_holder: string
  balance: string
  ifsc_code: string
  branch_name?: string
  mobile_number: string
  upi_id?: string
  status: string
  created_at: string
  updated_at: string
  user_id: number
}

export default function BankingPage() {
  const { toast } = useToast()

  type FormData = {
    bankName: string
    accountType: "savings" | "current"
    accountNumber: string
    confirmAccountNumber: string
    ifscCode: string
    accountHolderName: string
    mobileNumber: string
    upiId: string
  }

  const defaultFormData: FormData = {
    bankName: "",
    accountType: "savings",
    accountNumber: "",
    confirmAccountNumber: "",
    ifscCode: "",
    accountHolderName: "",
    mobileNumber: "",
    upiId: "",
  }

  const [accounts, setAccounts] = useState<IndianBankAccount[]>([])
  const [showConnectForm, setShowConnectForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)
  const [formData, setFormData] = useState<FormData>(defaultFormData)

  const resetForm = () => {
    setFormData(defaultFormData)
  }

  useEffect(() => {
    fetchBankAccounts()
  }, [])

  const fetchBankAccounts = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/bank/indian/accounts?userId=1")
      const data = await response.json()

      if (response.ok) {
        setAccounts(data.accounts)
      } else {
        throw new Error(data.message)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch bank accounts",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const connectBankAccount = async () => {
    if (!formData.bankName || !formData.accountType || !formData.accountNumber || !formData.confirmAccountNumber || 
        !formData.ifscCode || !formData.accountHolderName || !formData.mobileNumber) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" })
      return
    }

    if (formData.accountNumber !== formData.confirmAccountNumber) {
      toast({ title: "Error", description: "Account numbers do not match", variant: "destructive" })
      return
    }

    setConnecting(true)
    try {
      const response = await fetch("/api/bank/indian/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bankName: formData.bankName,
          accountType: formData.accountType,
          accountNumber: formData.accountNumber,
          accountHolder: formData.accountHolderName,
          ifscCode: formData.ifscCode.toUpperCase(),
          mobileNumber: formData.mobileNumber,
          upiId: formData.upiId || undefined,
          userId: 1, // In production, get from JWT
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({ title: "Success", description: "Indian bank account connected successfully!" })
        setShowConnectForm(false)
        resetForm()

        fetchBankAccounts()
      } else {
        toast({ title: "Error", description: data.message, variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to connect bank account", variant: "destructive" })
    } finally {
      setConnecting(false)
    }
  }

  const syncAccount = async (accountId: string) => {
    toast({ title: "Syncing", description: "Refreshing account data..." })
    // Simulate sync delay
    setTimeout(() => {
      toast({ title: "Success", description: "Account synced successfully!" })
      fetchBankAccounts()
    }, 2000)
  }

  const totalBalance = accounts.reduce((sum, account) => {
    const balance = Number(account.balance) || 0
    return sum + balance
  }, 0)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Banking</h1>
            <p className="text-gray-600">Connect and manage your bank accounts</p>
          </div>
          <Button onClick={() => setShowConnectForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Connect Indian Bank Account
          </Button>
        </div>

        {/* Account List */}
        <div className="space-y-4">
          {accounts.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Bank Accounts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {accounts.map((account) => (
                    <div key={account.id} className="flex justify-between items-center p-4 border rounded-lg">
                      <div>
                        <h3 className="font-semibold">{account.bank_name}</h3>
                        <p className="text-sm text-gray-600">{account.account_holder}</p>
                        <p className="text-sm text-gray-600">IFSC: {account.ifsc_code}</p>
                        <p className="text-sm text-gray-600">Created: {new Date(account.created_at).toLocaleDateString()}</p>
                        {account.upi_id && <p className="text-sm text-gray-600">UPI: {account.upi_id}</p>}
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">₹{Number(account.balance).toFixed(2)}</p>
                        <Badge variant={account.status === 'active' ? 'default' : 'secondary'}>
                          {account.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-8">
                <div className="text-center space-y-2">
                  <AlertCircle className="h-8 w-8 mx-auto text-gray-400" />
                  <h3 className="font-semibold">No Bank Accounts</h3>
                  <p className="text-sm text-gray-600">Connect your first bank account to get started</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
              <Banknote className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{Number(totalBalance).toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Across all accounts</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Connected Accounts</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{accounts.length}</div>
              <p className="text-xs text-muted-foreground">Active connections</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Last Sync</CardTitle>
              <RefreshCw className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{accounts.length > 0 ? "2m ago" : "Never"}</div>
              <p className="text-xs text-muted-foreground">Most recent update</p>
            </CardContent>
          </Card>
        </div>

        {/* Connect Bank Form */}
        {showConnectForm && (
          <Card>
            <CardHeader>
              <CardTitle>Connect Bank Account</CardTitle>
              <CardDescription>Securely connect your bank account to automatically sync transactions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Select
                    value={formData.bankName}
                    onValueChange={(value) => setFormData({ ...formData, bankName: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your bank" />
                    </SelectTrigger>
                    <SelectContent>
                      {indianBanks.map((bank) => (
                        <SelectItem key={bank.code} value={bank.code}>
                          {bank.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accountType">Account Type</Label>
                  <Select
                    value={formData.accountType}
                    onValueChange={(value: "savings" | "current") => setFormData({ ...formData, accountType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select account type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="savings">Savings Account</SelectItem>
                      <SelectItem value="current">Current Account</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="accountHolderName">Account Holder Name</Label>
                  <Input
                    id="accountHolderName"
                    placeholder="As per bank records"
                    value={formData.accountHolderName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({ ...prev, accountHolderName: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accountNumber">Account Number</Label>
                  <Input
                    id="accountNumber"
                    type="password"
                    placeholder="Enter account number"
                    value={formData.accountNumber}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({ ...prev, accountNumber: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmAccountNumber">Confirm Account Number</Label>
                  <Input
                    id="confirmAccountNumber"
                    placeholder="Re-enter account number"
                    value={formData.confirmAccountNumber}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({ ...prev, confirmAccountNumber: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ifscCode">IFSC Code</Label>
                  <Input
                    id="ifscCode"
                    placeholder="e.g., SBIN0125620"
                    value={formData.ifscCode}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({ ...prev, ifscCode: e.target.value.toUpperCase() }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mobileNumber">Registered Mobile Number</Label>
                  <Input
                    id="mobileNumber"
                    placeholder="10-digit mobile number"
                    value={formData.mobileNumber}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({ ...prev, mobileNumber: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="upiId">UPI ID (Optional)</Label>
                  <Input
                    id="upiId"
                    placeholder="yourname@bank"
                    value={formData.upiId}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({ ...prev, upiId: e.target.value }))}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <p className="text-sm text-blue-800">
                  Your bank details will be verified through secure banking channels. Make sure all details match your bank records.
                </p>
              </div>

              <div className="flex gap-2">
                <Button onClick={connectBankAccount} disabled={connecting}>
                  {connecting ? "Connecting..." : "Connect Account"}
                </Button>
                <Button variant="outline" onClick={() => setShowConnectForm(false)}>
                  Cancel
                </Button>
              </div>

// ...

            </CardContent>
          </Card>
        )}

        {/* Connected Accounts */}
        <Card>
          <CardHeader>
            <CardTitle>Connected Accounts</CardTitle>
            <CardDescription>Your linked bank accounts and their current balances</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-16 bg-gray-200 rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : accounts.length === 0 ? (
              <div className="text-center py-8">
                <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No bank accounts connected</p>
                <p className="text-sm text-gray-400">Connect your first account to get started</p>
              </div>
            ) : (
              <div className="space-y-4">
                {accounts.map((account) => (
                  <div
                    key={account.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-medium">{account.account_name}</h3>
                        <Badge className="bg-green-100 text-green-800">{account.status}</Badge>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-gray-600">
                        <span>Bank: {account.bank_name}</span>
                        <span>Type: {account.account_type}</span>
                        <span>Last synced: {new Date(account.last_synced).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold">${Number(account.balance || 0).toFixed(2)}</p>
                      <p className="text-sm text-gray-600">{account.currency}</p>
                    </div>
                    <div className="ml-4">
                      <Button variant="outline" size="sm" onClick={() => syncAccount(account.account_id)}>
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
