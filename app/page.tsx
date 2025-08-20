"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Brain, Shield, Zap, Globe, TrendingUp, ArrowRight, Star } from "lucide-react"
import { AnimatedFeatures } from "@/components/animated-features"

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    // Check if user is already authenticated
    const token = localStorage.getItem("authToken")
    if (token) {
      router.push("/dashboard")
    }
  }, [router])

  const features = [
    {
      icon: FileText,
      title: "GST-Ready Invoicing",
      description: "Automatically generate GST-compliant invoices with CGST, SGST, and IGST calculations.",
      color: "text-blue-600",
    },
    {
      icon: Brain,
      title: "AI-Powered Tax Analysis",
      description: "Get intelligent insights for tax planning and GST filing with automated categorization.",
      color: "text-purple-600",
    },
    {
      icon: Shield,
      title: "RBI Compliant Security",
      description: "Your data is protected with RBI-compliant encryption and security measures.",
      color: "text-green-600",
    },
    {
      icon: Globe,
      title: "UPI & Indian Payment Methods",
      description: "Support for UPI, NEFT, RTGS, and all major Indian payment systems.",
      color: "text-orange-600",
    },
    {
      icon: Zap,
      title: "Business Registration Ready",
      description: "Easy integration with GSTIN, PAN, and TAN for seamless business operations.",
      color: "text-yellow-600",
    },
    {
      icon: TrendingUp,
      title: "Advanced Analytics",
      description: "Visualize your spending patterns with detailed charts and reports.",
      color: "text-red-600",
    },
  ]

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Small Business Owner",
      content:
        "Smart Invoice has transformed how I manage my business finances. The OCR feature saves me hours every week!",
      rating: 5,
    },
    {
      name: "Michael Chen",
      role: "Freelancer",
      content: "The AI insights helped me identify unnecessary subscriptions and save over $200 per month.",
      rating: 5,
    },
    {
      name: "Emily Rodriguez",
      role: "Startup Founder",
      content: "Perfect for tracking expenses across multiple currencies. The dashboard is incredibly intuitive.",
      rating: 5,
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-blue-600">Smart Invoice</Link>
            <div className="flex items-center space-x-4">
              <Button asChild variant="ghost">
                <Link href="/auth/signin">Login</Link>
              </Button>
              <Button asChild>
                <Link href="/auth/signup">Sign Up</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <Badge className="mb-4 bg-blue-100 text-blue-800 hover:bg-blue-100">🚀 AI-Powered Invoice Management</Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Manage Your Invoices
            <span className="text-blue-600 block">Smarter, Not Harder</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Transform your invoice management with AI-powered OCR, smart categorization, and automated insights. Save
            time, reduce errors, and gain financial clarity.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Button asChild size="lg" className="rounded-full">
              <Link href="/auth/signup">Start Free Trial</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-full"
            >
              <Link href="#features">
                GST Features <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-4 flex items-center justify-center gap-2">
            <Badge variant="secondary">GSTIN Ready</Badge>
            <Badge variant="secondary">UPI Enabled</Badge>
            <Badge variant="secondary">RBI Compliant</Badge>
          </div>
          <p className="text-sm text-gray-500 mt-4">No credit card required • 14-day free trial • Cancel anytime</p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          {/* Indian Features Section */}
          <div className="mb-20">
            <AnimatedFeatures
              features={[
                {
                  title: "GST Compliant",
                  description: "Automatic CGST, SGST & IGST calculations with proper tax filing support.",
                },
                {
                  title: "Indian Payment Ready",
                  description: "Built-in support for UPI, NEFT, RTGS, and all major Indian payment methods.",
                },
                {
                  title: "Business Ready",
                  description: "Easy integration with GSTIN, PAN, and other Indian business requirements.",
                },
              ]}
            />
          </div>
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Smart GST Billing & Invoice Management for Indian Businesses
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Simplify your GST compliance and invoice processing with AI-powered automation. Generate GST-ready invoices,
              track input credits, and manage your business finances effortlessly.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center mb-4`}>
                      <feature.icon className={`h-6 w-6 ${feature.color}`} />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-gray-600">{feature.description}</CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Loved by Businesses Worldwide</h2>
            <p className="text-xl text-gray-600">See what our customers have to say about Smart Invoice</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-4">"{testimonial.content}"</p>
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-500">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      {/* Stats Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="mt-16 sm:mt-20">
          <div className="-mx-6 grid grid-cols-1 gap-0.5 overflow-hidden sm:mx-0 sm:rounded-2xl md:grid-cols-3">
            <div className="bg-gray-400/5 p-8 sm:p-10">
              <div className="font-semibold text-3xl text-white">50k+</div>
              <div className="mt-2 text-white">Indian Businesses</div>
            </div>
            <div className="bg-gray-400/5 p-8 sm:p-10">
              <div className="font-semibold text-3xl text-white">₹500Cr+</div>
              <div className="mt-2 text-white">GST Filed</div>
            </div>
            <div className="bg-gray-400/5 p-8 sm:p-10">
              <div className="font-semibold text-3xl text-white">28+</div>
              <div className="mt-2 text-white">States Covered</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Invoice Management?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of businesses already using Smart Invoice to streamline their finances.
          </p>
          <Link href="/auth/signup">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-3">
              Start Your Free Trial
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold">Smart Invoice</span>
              </div>
              <p className="text-gray-400">AI-powered invoice management for modern businesses.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="#" className="hover:text-white">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    API
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Integrations
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="#" className="hover:text-white">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="#" className="hover:text-white">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white">
                    Terms
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white">
                    Privacy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Smart Invoice. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
