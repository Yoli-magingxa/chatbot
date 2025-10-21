"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Shield, Clock, CheckCircle2, Mail, Phone, MapPin, MessageSquare } from "lucide-react"
import { login } from "@/lib/auth"
import { useRouter } from "next/navigation"
import { Logo } from "@/components/logo"
import { DemoModal } from "@/components/demo-modal"

export default function LandingPage() {
  const [showLogin, setShowLogin] = useState(false)
  const [showDemo, setShowDemo] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const session = await login(email, password)

      if (!session) {
        setError("Invalid credentials or inactive account")
        setLoading(false)
        return
      }

      // Redirect based on role
      if (session.user.role === "admin") {
        router.push("/admin")
      } else {
        router.push("/chat")
      }
    } catch (err) {
      setError("An error occurred. Please try again.")
      setLoading(false)
    }
  }

  if (showLogin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="mb-6 text-center">
              <div className="flex justify-center mb-4">
                <Logo size="lg" showText={false} />
              </div>
              <h1 className="text-2xl font-bold text-balance">Welcome Back</h1>
              <p className="text-muted-foreground mt-2">Sign in to access your stakeholder questionnaire</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</div>}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>

              <Button type="button" variant="ghost" className="w-full" onClick={() => setShowLogin(false)}>
                Back to Home
              </Button>
            </form>

            <div className="mt-6 p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
              <p className="font-medium mb-2">Demo Credentials:</p>
              <p>Stakeholder: stakeholder@example.com</p>
              <p>Admin: admin@iicts.co.za</p>
              <p className="mt-2 text-xs">Password: any password</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FBF7F4]">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Logo size="md" />
          <Button onClick={() => setShowLogin(true)} size="lg" className="bg-[#FF6B35] hover:bg-[#FF6B35]/90">
            Client Login
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12 md:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Text Content */}
          <div>
            <div className="inline-block bg-[#FFE8E0] text-[#FF6B35] px-4 py-2 rounded-full text-sm font-medium mb-6">
              Intelligent Stakeholder Engagement
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-balance mb-6 leading-tight">
              Streamline Your <span className="text-[#FF6B35]">Questionnaires</span>
            </h1>

            <p className="text-lg md:text-xl text-gray-600 text-balance mb-8 leading-relaxed">
              Our intelligent chatbot system makes stakeholder engagement simple and efficient. Create, distribute, and
              analyze questionnaires with ease while maintaining complete control over your data.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button
                onClick={() => setShowLogin(true)}
                size="lg"
                className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-lg px-8 py-6"
              >
                Get Started
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-8 py-6 border-2 bg-transparent"
                onClick={() => setShowDemo(true)}
              >
                View Demo
              </Button>
            </div>
          </div>

          {/* Right Column - Chat Preview Mockup */}
          <div className="relative">
            <Card className="bg-[#FFF5F0] border-none shadow-xl">
              <CardContent className="p-8 space-y-6">
                {/* Question 1 */}
                <div className="flex gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-[#FF6B35] rounded-full flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="bg-white rounded-2xl rounded-tl-none p-4 shadow-sm">
                      <p className="text-gray-800">What is your primary business objective?</p>
                    </div>
                  </div>
                </div>

                {/* Answer 1 */}
                <div className="flex justify-end">
                  <div className="bg-[#FF6B35] text-white rounded-2xl rounded-tr-none px-6 py-4 shadow-sm max-w-[80%]">
                    <p className="font-medium">Increase market share by 25%</p>
                  </div>
                </div>

                {/* Question 2 */}
                <div className="flex gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-[#FF6B35] rounded-full flex items-center justify-center">
                      <MessageSquare className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="bg-white rounded-2xl rounded-tl-none p-4 shadow-sm">
                      <p className="text-gray-800">What challenges are you currently facing?</p>
                    </div>
                  </div>
                </div>

                {/* Progress Indicator */}
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Question 2 of 10</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-[#FF6B35] h-2 rounded-full" style={{ width: "20%" }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-3xl md:text-4xl font-bold text-center mb-12 text-balance">How It Works</h3>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#FFE8E0] text-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h4 className="font-semibold mb-2 text-lg">Secure Login</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Receive unique credentials from IICTS for your engagement
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#FFE8E0] text-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h4 className="font-semibold mb-2 text-lg">Answer Questions</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Our chatbot guides you through a tailored questionnaire
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#FFE8E0] text-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h4 className="font-semibold mb-2 text-lg">Save Progress</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Pause anytime and return later - your progress is saved
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#FFE8E0] text-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                4
              </div>
              <h4 className="font-semibold mb-2 text-lg">Get Confirmation</h4>
              <p className="text-sm text-gray-600 leading-relaxed">
                Receive notification when complete - so does your BA
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16 bg-[#FBF7F4]">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12 text-balance">Why Choose Our Platform</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Secure & Private</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  All responses are encrypted and stored securely. Accounts are deactivated after engagement completion.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Save Your Progress</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  No need to complete everything at once. Your progress is automatically saved as you go.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-primary" />
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Easy to Use</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Simple, conversational interface that guides you through each question with clear progress tracking.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="container mx-auto px-4 py-16 bg-white">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-4 text-balance">Get in Touch</h3>
          <p className="text-center text-muted-foreground mb-12">
            Interested in using our stakeholder engagement platform? Contact us today.
          </p>

          <Card>
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium mb-1">Email</p>
                    <a href="mailto:info@izingcweti.co.za" className="text-sm text-primary hover:underline">
                      info@izingcweti.co.za
                    </a>
                  </div>
                </div>

                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium mb-1">Phone</p>
                    <a href="tel:+27311096662" className="text-sm text-primary hover:underline">
                      031 109 6662
                    </a>
                  </div>
                </div>

                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium mb-1">Location</p>
                    <p className="text-sm text-muted-foreground">14 Timeball Boulevard</p>
                    <p className="text-sm text-muted-foreground">Point Waterfront, Durban 4001</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <Logo size="sm" showText={false} />
            <p className="text-sm text-muted-foreground">© 2025 Izingcweti ICT Solutions. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <DemoModal open={showDemo} onOpenChange={setShowDemo} />
    </div>
  )
}
