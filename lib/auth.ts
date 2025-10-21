// Mock authentication utilities (replace with real auth when database is connected)

import type { User, AuthSession } from "./types"

const STORAGE_KEY = "izingcweti_auth"

// Mock users for demo purposes
const MOCK_USERS: User[] = [
  {
    id: "stakeholder-1",
    email: "stakeholder@example.com",
    name: "John Stakeholder",
    role: "stakeholder",
    isActive: true,
    assignedQuestionnaireId: "q1",
    createdAt: new Date().toISOString(),
  },
  {
    id: "admin-1",
    email: "admin@iicts.co.za",
    name: "Business Analyst",
    role: "admin",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
]

export async function login(email: string, password: string): Promise<AuthSession | null> {
  // Mock authentication - in production, this would call your backend
  const user = MOCK_USERS.find((u) => u.email === email && u.isActive)

  if (!user) {
    return null
  }

  const session: AuthSession = {
    user,
    token: `mock-token-${user.id}`,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  }

  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  }

  return session
}

export function logout(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY)
  }
}

export function getSession(): AuthSession | null {
  if (typeof window === "undefined") {
    return null
  }

  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    return null
  }

  try {
    const session: AuthSession = JSON.parse(stored)

    // Check if session is expired
    if (new Date(session.expiresAt) < new Date()) {
      logout()
      return null
    }

    return session
  } catch {
    return null
  }
}

export function requireAuth(role?: "stakeholder" | "admin"): User | null {
  const session = getSession()

  if (!session) {
    return null
  }

  if (role && session.user.role !== role) {
    return null
  }

  return session.user
}
