// Local storage utilities for demo purposes (replace with database calls)

import type { Questionnaire, Response, ChatProgress, User } from "./types"

const QUESTIONNAIRES_KEY = "izingcweti_questionnaires"
const RESPONSES_KEY = "izingcweti_responses"
const PROGRESS_KEY = "izingcweti_progress"
const USERS_KEY = "izingcweti_users"

// Mock data
const MOCK_QUESTIONNAIRE: Questionnaire = {
  id: "q1",
  title: "Stakeholder Engagement Survey",
  description: "Please answer the following questions about your project requirements",
  createdBy: "admin-1",
  createdAt: new Date().toISOString(),
  isActive: true,
  questions: [
    { id: "q1-1", text: "What is your primary business objective for this project?", order: 1, questionnaireId: "q1" },
    { id: "q1-2", text: "What are the key challenges you are currently facing?", order: 2, questionnaireId: "q1" },
    { id: "q1-3", text: "What is your expected timeline for project completion?", order: 3, questionnaireId: "q1" },
    { id: "q1-4", text: "What is your budget range for this engagement?", order: 4, questionnaireId: "q1" },
    { id: "q1-5", text: "Who are the key stakeholders involved in decision-making?", order: 5, questionnaireId: "q1" },
    { id: "q1-6", text: "What success metrics will you use to evaluate the project?", order: 6, questionnaireId: "q1" },
    { id: "q1-7", text: "Are there any technical constraints we should be aware of?", order: 7, questionnaireId: "q1" },
    { id: "q1-8", text: "What is your preferred communication frequency?", order: 8, questionnaireId: "q1" },
    {
      id: "q1-9",
      text: "Do you have any existing systems that need to be integrated?",
      order: 9,
      questionnaireId: "q1",
    },
    { id: "q1-10", text: "What additional information would you like to share?", order: 10, questionnaireId: "q1" },
  ],
}

// Initialize mock data
function initializeMockData() {
  if (typeof window === "undefined") return

  if (!localStorage.getItem(QUESTIONNAIRES_KEY)) {
    localStorage.setItem(QUESTIONNAIRES_KEY, JSON.stringify([MOCK_QUESTIONNAIRE]))
  }
}

// Questionnaires
export function getQuestionnaires(): Questionnaire[] {
  initializeMockData()
  if (typeof window === "undefined") return []

  const stored = localStorage.getItem(QUESTIONNAIRES_KEY)
  return stored ? JSON.parse(stored) : []
}

export function getQuestionnaireById(id: string): Questionnaire | null {
  const questionnaires = getQuestionnaires()
  return questionnaires.find((q) => q.id === id) || null
}

export function saveQuestionnaire(questionnaire: Questionnaire): void {
  if (typeof window === "undefined") return

  const questionnaires = getQuestionnaires()
  const index = questionnaires.findIndex((q) => q.id === questionnaire.id)

  if (index >= 0) {
    questionnaires[index] = questionnaire
  } else {
    questionnaires.push(questionnaire)
  }

  localStorage.setItem(QUESTIONNAIRES_KEY, JSON.stringify(questionnaires))
}

export function deleteQuestionnaire(id: string): void {
  if (typeof window === "undefined") return

  const questionnaires = getQuestionnaires().filter((q) => q.id !== id)
  localStorage.setItem(QUESTIONNAIRES_KEY, JSON.stringify(questionnaires))
}

// Responses
export function getResponses(userId: string, questionnaireId: string): Response[] {
  if (typeof window === "undefined") return []

  const stored = localStorage.getItem(RESPONSES_KEY)
  const allResponses: Response[] = stored ? JSON.parse(stored) : []

  return allResponses.filter((r) => r.userId === userId)
}

export function saveResponse(response: Response): void {
  if (typeof window === "undefined") return

  const stored = localStorage.getItem(RESPONSES_KEY)
  const responses: Response[] = stored ? JSON.parse(stored) : []

  responses.push(response)
  localStorage.setItem(RESPONSES_KEY, JSON.stringify(responses))
}

// Progress
export function getProgress(userId: string): ChatProgress | null {
  if (typeof window === "undefined") return null

  const stored = localStorage.getItem(`${PROGRESS_KEY}_${userId}`)
  return stored ? JSON.parse(stored) : null
}

export function saveProgress(progress: ChatProgress): void {
  if (typeof window === "undefined") return

  localStorage.setItem(`${PROGRESS_KEY}_${progress.userId}`, JSON.stringify(progress))
}

export function clearProgress(userId: string): void {
  if (typeof window === "undefined") return

  localStorage.removeItem(`${PROGRESS_KEY}_${userId}`)
}

export function clearUserResponses(userId: string): void {
  if (typeof window === "undefined") return

  const stored = localStorage.getItem(RESPONSES_KEY)
  if (!stored) return

  const allResponses: Response[] = JSON.parse(stored)
  const filteredResponses = allResponses.filter((r) => r.userId !== userId)

  localStorage.setItem(RESPONSES_KEY, JSON.stringify(filteredResponses))
}

// Users (for admin management)
export function getAllUsers(): User[] {
  if (typeof window === "undefined") return []

  const stored = localStorage.getItem(USERS_KEY)
  return stored ? JSON.parse(stored) : []
}

export function saveUser(user: User): void {
  if (typeof window === "undefined") return

  const users = getAllUsers()
  const index = users.findIndex((u) => u.id === user.id)

  if (index >= 0) {
    users[index] = user
  } else {
    users.push(user)
  }

  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}
