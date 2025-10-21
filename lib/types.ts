// Data models for the Izingcweti Chatbot System

export type UserRole = "stakeholder" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  isActive: boolean
  assignedQuestionnaireId?: string
  createdAt: string
  deactivatedAt?: string
}

export interface Question {
  id: string
  text: string
  order: number
  questionnaireId: string
}

export interface Questionnaire {
  id: string
  title: string
  description: string
  createdBy: string
  createdAt: string
  questions: Question[]
  isActive: boolean
}

export interface Response {
  id: string
  questionId: string
  userId: string
  answer: string
  answeredAt: string
}

export interface ChatProgress {
  userId: string
  questionnaireId: string
  currentQuestionIndex: number
  totalQuestions: number
  responses: Response[]
  isCompleted: boolean
  lastUpdated: string
}

export interface AuthSession {
  user: User
  token: string
  expiresAt: string
}
