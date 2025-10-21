"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { requireAuth, logout } from "@/lib/auth"
import {
  getQuestionnaireById,
  getProgress,
  saveProgress,
  saveResponse,
  clearProgress,
  clearUserResponses,
} from "@/lib/storage"
import { createNotification, sendEmailNotification } from "@/lib/notifications"
import { NotificationBell } from "@/components/notification-bell"
import type { ChatProgress, Questionnaire, User } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MessageSquare, LogOut, UserIcon, CheckCircle2, Send } from "lucide-react"
import { Logo } from "@/components/logo"

export default function ChatPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [questionnaire, setQuestionnaire] = useState<Questionnaire | null>(null)
  const [progress, setProgress] = useState<ChatProgress | null>(null)
  const [currentAnswer, setCurrentAnswer] = useState("")
  const [messages, setMessages] = useState<Array<{ role: "bot" | "user"; content: string }>>([])
  const [isComplete, setIsComplete] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const currentUser = requireAuth("stakeholder")

    if (!currentUser) {
      router.push("/")
      return
    }

    setUser(currentUser)

    // Load questionnaire
    if (currentUser.assignedQuestionnaireId) {
      const q = getQuestionnaireById(currentUser.assignedQuestionnaireId)
      if (q) {
        setQuestionnaire(q)

        // Load or initialize progress
        let existingProgress = getProgress(currentUser.id)

        if (!existingProgress) {
          existingProgress = {
            userId: currentUser.id,
            questionnaireId: q.id,
            currentQuestionIndex: 0,
            totalQuestions: q.questions.length,
            responses: [],
            isCompleted: false,
            lastUpdated: new Date().toISOString(),
          }
          saveProgress(existingProgress)
        }

        setProgress(existingProgress)

        // Build message history
        const msgs: Array<{ role: "bot" | "user"; content: string }> = [
          {
            role: "bot",
            content: `Hello ${currentUser.name}! I'm your IICTS engagement assistant. I'll be guiding you through a questionnaire to better understand your project requirements. You can pause at any time and return later - your progress will be saved automatically.`,
          },
        ]

        // Add previous Q&A
        existingProgress.responses.forEach((response) => {
          const question = q.questions.find((q) => q.id === response.questionId)
          if (question) {
            msgs.push({ role: "bot", content: question.text })
            msgs.push({ role: "user", content: response.answer })
          }
        })

        // Add current question if not complete
        if (!existingProgress.isCompleted && existingProgress.currentQuestionIndex < q.questions.length) {
          const currentQuestion = q.questions[existingProgress.currentQuestionIndex]
          msgs.push({ role: "bot", content: currentQuestion.text })
        } else if (existingProgress.isCompleted) {
          msgs.push({
            role: "bot",
            content:
              "Thank you for completing the questionnaire! Your responses have been recorded and your Business Analyst has been notified. You may now log out.",
          })
          setIsComplete(true)
        }

        setMessages(msgs)
      }
    }

    setLoading(false)
  }, [router])

  const handleSubmitAnswer = () => {
    if (!currentAnswer.trim() || !user || !questionnaire || !progress) return

    const currentQuestion = questionnaire.questions[progress.currentQuestionIndex]

    // Save response
    const response = {
      id: `${user.id}-${currentQuestion.id}-${Date.now()}`,
      questionId: currentQuestion.id,
      userId: user.id,
      answer: currentAnswer.trim(),
      answeredAt: new Date().toISOString(),
    }

    saveResponse(response)

    // Update messages
    const newMessages = [...messages, { role: "user" as const, content: currentAnswer.trim() }]

    // Update progress
    const newProgress: ChatProgress = {
      ...progress,
      currentQuestionIndex: progress.currentQuestionIndex + 1,
      responses: [...progress.responses, response],
      lastUpdated: new Date().toISOString(),
    }

    // Check if complete
    if (newProgress.currentQuestionIndex >= questionnaire.questions.length) {
      newProgress.isCompleted = true
      newMessages.push({
        role: "bot",
        content:
          "Thank you for completing the questionnaire! Your responses have been recorded and your Business Analyst has been notified. You may now log out.",
      })
      setIsComplete(true)

      // Notify the stakeholder
      createNotification({
        userId: user.id,
        type: "completion",
        title: "Questionnaire Completed",
        message: `You have successfully completed the "${questionnaire.title}" questionnaire. Thank you for your responses!`,
        read: false,
      })

      // Send email to stakeholder
      sendEmailNotification(
        user.email,
        "Questionnaire Completed - IICTS",
        `Dear ${user.name},\n\nThank you for completing the "${questionnaire.title}" questionnaire. Your responses have been recorded and your Business Analyst will review them shortly.\n\nBest regards,\nIzingcweti ICT Solutions`,
      )

      // Notify the admin/BA (using admin-1 as the BA)
      createNotification({
        userId: "admin-1",
        type: "completion",
        title: "Stakeholder Completed Questionnaire",
        message: `${user.name} has completed the "${questionnaire.title}" questionnaire. Review their responses in the admin dashboard.`,
        read: false,
      })

      // Send email to BA
      sendEmailNotification(
        "admin@iicts.co.za",
        "Stakeholder Questionnaire Completed - IICTS",
        `A stakeholder has completed a questionnaire.\n\nStakeholder: ${user.name} (${user.email})\nQuestionnaire: ${questionnaire.title}\nCompleted: ${new Date().toLocaleString()}\n\nPlease review their responses in the admin dashboard.`,
      )
    } else {
      // Add next question
      const nextQuestion = questionnaire.questions[newProgress.currentQuestionIndex]
      newMessages.push({ role: "bot", content: nextQuestion.text })
    }

    saveProgress(newProgress)
    setProgress(newProgress)
    setMessages(newMessages)
    setCurrentAnswer("")

    // Scroll to bottom
    setTimeout(() => {
      const chatContainer = document.getElementById("chat-messages")
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight
      }
    }, 100)
  }

  const handleLogout = () => {
    if (user) {
      // Clear all chat data for this user
      clearProgress(user.id)
      clearUserResponses(user.id)
    }
    logout()
    router.push("/")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <MessageSquare className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading your questionnaire...</p>
        </div>
      </div>
    )
  }

  if (!questionnaire || !progress) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">No questionnaire assigned to your account.</p>
            <Button onClick={handleLogout}>Return to Home</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const progressPercentage = (progress.currentQuestionIndex / progress.totalQuestions) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex">
      {/* Sidebar */}
      <aside className="w-80 border-r bg-card hidden lg:flex flex-col">
        <div className="p-6 border-b">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1">
              <Logo size="sm" />
            </div>
            {user && <NotificationBell userId={user.id} />}
          </div>

          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <Avatar>
              <AvatarFallback className="bg-primary text-primary-foreground">
                {user?.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 p-6">
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2 text-sm">Current Questionnaire</h3>
              <p className="text-sm text-muted-foreground">{questionnaire.title}</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-sm">Progress</h3>
                <span className="text-sm text-muted-foreground">
                  {progress.currentQuestionIndex} / {progress.totalQuestions}
                </span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">
                {isComplete
                  ? "Completed"
                  : `Question ${progress.currentQuestionIndex + 1} of ${progress.totalQuestions}`}
              </p>
            </div>

            {isComplete && (
              <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm mb-1">Questionnaire Complete</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Your responses have been submitted successfully.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t">
          <Button variant="outline" className="w-full bg-transparent" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Log Out
          </Button>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className="lg:hidden border-b bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <Logo size="sm" showText={false} />
            <div className="flex items-center gap-2">
              {user && <NotificationBell userId={user.id} />}
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Question {progress.currentQuestionIndex + 1} of {progress.totalQuestions}
            </span>
            <Progress value={progressPercentage} className="h-1.5 w-32" />
          </div>
        </header>

        {/* Chat Messages */}
        <div id="chat-messages" className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              {message.role === "bot" && (
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                  <Logo size="sm" showText={false} />
                </div>
              )}
              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 ${
                  message.role === "bot"
                    ? "bg-card border text-card-foreground"
                    : "bg-primary text-primary-foreground ml-auto"
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
              </div>
              {message.role === "user" && (
                <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                  <UserIcon className="w-5 h-5 text-muted-foreground" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input Area */}
        {!isComplete && (
          <div className="border-t bg-card p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
              <div className="flex gap-3">
                <Textarea
                  placeholder="Type your answer here..."
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      handleSubmitAnswer()
                    }
                  }}
                  className="min-h-[80px] resize-none"
                />
                <Button onClick={handleSubmitAnswer} disabled={!currentAnswer.trim()} size="lg" className="px-6">
                  <Send className="w-5 h-5" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">Press Enter to send, Shift+Enter for new line</p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
