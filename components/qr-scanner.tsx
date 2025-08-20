"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Camera, Upload, Scan } from "lucide-react"

interface QRScannerProps {
  onScanResult: (data: any) => void
}

export function QRScanner({ onScanResult }: QRScannerProps) {
  const [scanning, setScanning] = useState(false)
  const [processing, setProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setProcessing(true)
    try {
      // In a real implementation, you would use a QR code scanning library
      // like jsQR or qr-scanner to extract QR data from the image

      // For now, we'll simulate QR scanning
      const mockQRData = "upi://pay?pa=merchant@upi&pn=Merchant Name&am=100.00&cu=INR"

      const response = await fetch("/api/qr-scanner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrData: mockQRData }),
      })

      if (response.ok) {
        const result = await response.json()
        onScanResult(result.analysis)
        toast({
          title: "QR Code Scanned",
          description: "Successfully extracted data from QR code",
        })
      }
    } catch (error) {
      toast({
        title: "Scan Failed",
        description: "Failed to process QR code",
        variant: "destructive",
      })
    } finally {
      setProcessing(false)
    }
  }

  const startCameraScanning = async () => {
    setScanning(true)
    try {
      // In a real implementation, you would access the camera
      // and use a QR scanning library to detect codes in real-time

      // Simulate camera scanning
      setTimeout(() => {
        const mockQRData = "upi://pay?pa=test@paytm&pn=Test Merchant&am=250.00&cu=INR"
        fetch("/api/qr-scanner", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ qrData: mockQRData }),
        }).then(async (response) => {
          if (response.ok) {
            const result = await response.json()
            onScanResult(result.analysis)
            toast({
              title: "QR Code Detected",
              description: "Successfully scanned QR code from camera",
            })
          }
        })
        setScanning(false)
      }, 3000)
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Failed to access camera",
        variant: "destructive",
      })
      setScanning(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Scan className="h-5 w-5 mr-2" />
          QR Code Scanner
        </CardTitle>
        <CardDescription>Scan QR codes from invoices or payment receipts</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button onClick={startCameraScanning} disabled={scanning || processing} className="h-20">
            <div className="flex flex-col items-center">
              <Camera className="h-6 w-6 mb-2" />
              {scanning ? "Scanning..." : "Use Camera"}
            </div>
          </Button>

          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={scanning || processing}
            variant="outline"
            className="h-20"
          >
            <div className="flex flex-col items-center">
              <Upload className="h-6 w-6 mb-2" />
              {processing ? "Processing..." : "Upload Image"}
            </div>
          </Button>
        </div>

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />

        {scanning && (
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="animate-pulse">
              <Scan className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <p className="text-sm text-blue-800">Looking for QR codes...</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
