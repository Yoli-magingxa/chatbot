"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { requireAuth, logout } from "@/lib/auth"
import { getQuestionnaires, saveQuestionnaire, deleteQuestionnaire, getAllUsers, saveUser } from "@/lib/storage"
import { createNotification, sendEmailNotification } from "@/lib/notifications"
import { NotificationBell } from "@/components/notification-bell"
import type { Questionnaire, Question, User } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { LayoutDashboard, FileText, Users, Plus, Trash2, LogOut, CheckCircle2, XCircle, Upload } from "lucide-react"
import { Logo } from "@/components/logo"

export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  // New Questionnaire Dialog State
  const [showNewQuestionnaire, setShowNewQuestionnaire] = useState(false)
  const [newQTitle, setNewQTitle] = useState("")
  const [newQDescription, setNewQDescription] = useState("")
  const [newQuestions, setNewQuestions] = useState<string[]>([""])

  // New User Dialog State
  const [showNewUser, setShowNewUser] = useState(false)
  const [newUserName, setNewUserName] = useState("")
  const [newUserEmail, setNewUserEmail] = useState("")

  // CSV Upload State
  const [csvText, setCsvText] = useState("")

  useEffect(() => {
    const currentUser = requireAuth("admin")

    if (!currentUser) {
      router.push("/")
      return
    }

    setUser(currentUser)
    loadData()
    setLoading(false)
  }, [router])

  const loadData = () => {
    setQuestionnaires(getQuestionnaires())
    setUsers(getAllUsers())
  }

  const handleCreateQuestionnaire = () => {
    if (!newQTitle.trim() || !user) return

    const questions: Question[] = newQuestions
      .filter((q) => q.trim())
      .map((q, index) => ({
        id: `q-${Date.now()}-${index}`,
        text: q.trim(),
        order: index + 1,
        questionnaireId: `questionnaire-${Date.now()}`,
      }))

    if (questions.length === 0) return

    const newQuestionnaire: Questionnaire = {
      id: `questionnaire-${Date.now()}`,
      title: newQTitle.trim(),
      description: newQDescription.trim(),
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      questions,
      isActive: true,
    }

    saveQuestionnaire(newQuestionnaire)
    loadData()
    setShowNewQuestionnaire(false)
    setNewQTitle("")
    setNewQDescription("")
    setNewQuestions([""])
  }

  const handleCreateQuestionnaireFromCSV = () => {
    if (!csvText.trim() || !user) return

    const lines = csvText.split("\n").filter((line) => line.trim())
    if (lines.length === 0) return

    const questions: Question[] = lines.map((line, index) => ({
      id: `q-${Date.now()}-${index}`,
      text: line.trim(),
      order: index + 1,
      questionnaireId: `questionnaire-${Date.now()}`,
    }))

    const newQuestionnaire: Questionnaire = {
      id: `questionnaire-${Date.now()}`,
      title: newQTitle.trim() || "Imported Questionnaire",
      description: newQDescription.trim() || "Imported from CSV",
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      questions,
      isActive: true,
    }

    saveQuestionnaire(newQuestionnaire)
    loadData()
    setShowNewQuestionnaire(false)
    setNewQTitle("")
    setNewQDescription("")
    setCsvText("")
  }

  const handleDeleteQuestionnaire = (id: string) => {
    if (confirm("Are you sure you want to delete this questionnaire?")) {
      deleteQuestionnaire(id)
      loadData()
    }
  }

  const handleCreateUser = () => {
    if (!newUserName.trim() || !newUserEmail.trim()) return

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      role: "stakeholder",
      isActive: true,
      createdAt: new Date().toISOString(),
    }

    saveUser(newUser)
    loadData()
    setShowNewUser(false)
    setNewUserName("")
    setNewUserEmail("")

    sendEmailNotification(
      newUser.email,
      "Welcome to IICTS Engagement Platform",
      `Dear ${newUser.name},\n\nYour account has been created for the Izingcweti ICT Solutions Stakeholder Engagement Platform.\n\nEmail: ${newUser.email}\nPassword: (Use any password for demo)\n\nPlease log in at your earliest convenience to complete your assigned questionnaire.\n\nBest regards,\nIzingcweti ICT Solutions`,
    )
  }

  const handleToggleUserStatus = (userId: string) => {
    const userToUpdate = users.find((u) => u.id === userId)
    if (!userToUpdate) return

    const updatedUser: User = {
      ...userToUpdate,
      isActive: !userToUpdate.isActive,
      deactivatedAt: !userToUpdate.isActive ? undefined : new Date().toISOString(),
    }

    saveUser(updatedUser)
    loadData()
  }

  const handleAssignQuestionnaire = (userId: string, questionnaireId: string) => {
    const userToUpdate = users.find((u) => u.id === userId)
    if (!userToUpdate) return

    const questionnaire = questionnaires.find((q) => q.id === questionnaireId)

    const updatedUser: User = {
      ...userToUpdate,
      assignedQuestionnaireId: questionnaireId,
    }

    saveUser(updatedUser)
    loadData()

    if (questionnaireId && questionnaire) {
      createNotification({
        userId: userToUpdate.id,
        type: "assignment",
        title: "New Questionnaire Assigned",
        message: `You have been assigned the "${questionnaire.title}" questionnaire. Please log in to complete it.`,
        read: false,
      })

      sendEmailNotification(
        userToUpdate.email,
        "New Questionnaire Assigned - IICTS",
        `Dear ${userToUpdate.name},\n\nA new questionnaire has been assigned to you: "${questionnaire.title}"\n\n${questionnaire.description}\n\nPlease log in to the platform to complete it at your earliest convenience.\n\nBest regards,\nIzingcweti ICT Solutions`,
      )
    }
  }

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LayoutDashboard className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Logo size="md" showText={false} />
              <div>
                <h1 className="font-bold text-lg leading-tight">Admin Dashboard</h1>
                <p className="text-xs text-muted-foreground">Izingcweti ICT Solutions</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              {user && <NotificationBell userId={user.id} />}
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Log Out</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="overview">
              <LayoutDashboard className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="questionnaires">
              <FileText className="w-4 h-4 mr-2" />
              Questionnaires
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Questionnaires</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{questionnaires.length}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {questionnaires.filter((q) => q.isActive).length} active
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{users.length}</div>
                  <p className="text-xs text-muted-foreground mt-1">{users.filter((u) => u.isActive).length} active</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Assigned Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{users.filter((u) => u.assignedQuestionnaireId).length}</div>
                  <p className="text-xs text-muted-foreground mt-1">with questionnaires</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest questionnaires and user assignments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {questionnaires.slice(0, 5).map((q) => (
                    <div key={q.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{q.title}</p>
                        <p className="text-xs text-muted-foreground">{q.questions.length} questions</p>
                      </div>
                      <Badge variant={q.isActive ? "default" : "secondary"}>{q.isActive ? "Active" : "Inactive"}</Badge>
                    </div>
                  ))}
                  {questionnaires.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-8">No questionnaires yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Questionnaires Tab */}
          <TabsContent value="questionnaires" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Questionnaires</h2>
                <p className="text-muted-foreground">Manage engagement questionnaires</p>
              </div>
              <Dialog open={showNewQuestionnaire} onOpenChange={setShowNewQuestionnaire}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New Questionnaire
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Create New Questionnaire</DialogTitle>
                    <DialogDescription>Add questions manually or import from CSV</DialogDescription>
                  </DialogHeader>

                  <Tabs defaultValue="manual" className="mt-4">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                      <TabsTrigger value="csv">CSV Import</TabsTrigger>
                    </TabsList>

                    <TabsContent value="manual" className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          placeholder="e.g., Stakeholder Engagement Survey"
                          value={newQTitle}
                          onChange={(e) => setNewQTitle(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          placeholder="Brief description of this questionnaire"
                          value={newQDescription}
                          onChange={(e) => setNewQDescription(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Questions</Label>
                        {newQuestions.map((question, index) => (
                          <div key={index} className="flex gap-2">
                            <Input
                              placeholder={`Question ${index + 1}`}
                              value={question}
                              onChange={(e) => {
                                const updated = [...newQuestions]
                                updated[index] = e.target.value
                                setNewQuestions(updated)
                              }}
                            />
                            {newQuestions.length > 1 && (
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => {
                                  setNewQuestions(newQuestions.filter((_, i) => i !== index))
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setNewQuestions([...newQuestions, ""])}
                          className="w-full"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add Question
                        </Button>
                      </div>

                      <Button onClick={handleCreateQuestionnaire} className="w-full">
                        Create Questionnaire
                      </Button>
                    </TabsContent>

                    <TabsContent value="csv" className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="csv-title">Title</Label>
                        <Input
                          id="csv-title"
                          placeholder="e.g., Imported Questionnaire"
                          value={newQTitle}
                          onChange={(e) => setNewQTitle(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="csv-description">Description</Label>
                        <Textarea
                          id="csv-description"
                          placeholder="Brief description"
                          value={newQDescription}
                          onChange={(e) => setNewQDescription(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="csv-text">Questions (one per line)</Label>
                        <Textarea
                          id="csv-text"
                          placeholder="What is your primary objective?&#10;What challenges are you facing?&#10;What is your timeline?"
                          value={csvText}
                          onChange={(e) => setCsvText(e.target.value)}
                          className="min-h-[200px] font-mono text-sm"
                        />
                        <p className="text-xs text-muted-foreground">Enter one question per line</p>
                      </div>

                      <Button onClick={handleCreateQuestionnaireFromCSV} className="w-full">
                        <Upload className="w-4 h-4 mr-2" />
                        Import Questionnaire
                      </Button>
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {questionnaires.map((q) => (
                <Card key={q.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{q.title}</CardTitle>
                        <CardDescription>{q.description}</CardDescription>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteQuestionnaire(q.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{q.questions.length} questions</span>
                        <Badge variant={q.isActive ? "default" : "secondary"}>
                          {q.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <details className="text-sm">
                        <summary className="cursor-pointer text-primary hover:underline">View questions</summary>
                        <ol className="mt-2 space-y-1 pl-5 list-decimal">
                          {q.questions.map((question) => (
                            <li key={question.id} className="text-muted-foreground">
                              {question.text}
                            </li>
                          ))}
                        </ol>
                      </details>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {questionnaires.length === 0 && (
                <Card>
                  <CardContent className="py-12 text-center">
                    <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No questionnaires yet. Create your first one!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Users</h2>
                <p className="text-muted-foreground">Manage stakeholder accounts</p>
              </div>
              <Dialog open={showNewUser} onOpenChange={setShowNewUser}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New User
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New User</DialogTitle>
                    <DialogDescription>Add a new stakeholder account</DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="user-name">Name</Label>
                      <Input
                        id="user-name"
                        placeholder="John Doe"
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="user-email">Email</Label>
                      <Input
                        id="user-email"
                        type="email"
                        placeholder="john@example.com"
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                      />
                    </div>

                    <Button onClick={handleCreateUser} className="w-full">
                      Create User
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Assigned Questionnaire</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          {u.isActive ? (
                            <Badge variant="default" className="gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="gap-1">
                              <XCircle className="w-3 h-3" />
                              Inactive
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <select
                            className="text-sm border rounded px-2 py-1 bg-background"
                            value={u.assignedQuestionnaireId || ""}
                            onChange={(e) => handleAssignQuestionnaire(u.id, e.target.value)}
                          >
                            <option value="">None</option>
                            {questionnaires.map((q) => (
                              <option key={q.id} value={q.id}>
                                {q.title}
                              </option>
                            ))}
                          </select>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" onClick={() => handleToggleUserStatus(u.id)}>
                            {u.isActive ? "Deactivate" : "Activate"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {users.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                          No users yet. Create your first stakeholder account!
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
