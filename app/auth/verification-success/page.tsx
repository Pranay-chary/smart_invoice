import Link from "next/link"
import { CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function VerificationSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-green-600">Email Verified!</CardTitle>
          <CardDescription>Your email has been successfully verified. Welcome to Smart Invoice!</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-green-50 p-4 text-center">
            <p className="text-sm text-green-700">
              🎉 Your account is now active and ready to use. You should receive a welcome email shortly with next
              steps.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900">What's next?</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center">
                <span className="mr-2">📄</span>
                Upload your first invoice and let AI extract the data
              </li>
              <li className="flex items-center">
                <span className="mr-2">📊</span>
                Explore spending insights and analytics
              </li>
              <li className="flex items-center">
                <span className="mr-2">💰</span>
                Set up subscription tracking
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2 pt-4">
            <Button asChild className="w-full">
              <Link href="/auth/signin">Sign In to Your Account</Link>
            </Button>
            <Button variant="outline" asChild className="w-full">
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
