// Notification system for completion alerts

export interface Notification {
  id: string
  userId: string
  type: "completion" | "assignment" | "info"
  title: string
  message: string
  read: boolean
  createdAt: string
}

const NOTIFICATIONS_KEY = "izingcweti_notifications"

export function getNotifications(userId: string): Notification[] {
  if (typeof window === "undefined") return []

  const stored = localStorage.getItem(NOTIFICATIONS_KEY)
  const allNotifications: Notification[] = stored ? JSON.parse(stored) : []

  return allNotifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function createNotification(notification: Omit<Notification, "id" | "createdAt">): void {
  if (typeof window === "undefined") return

  const newNotification: Notification = {
    ...notification,
    id: `notif-${Date.now()}`,
    createdAt: new Date().toISOString(),
  }

  const stored = localStorage.getItem(NOTIFICATIONS_KEY)
  const notifications: Notification[] = stored ? JSON.parse(stored) : []
  notifications.push(newNotification)

  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications))
}

export function markNotificationAsRead(notificationId: string): void {
  if (typeof window === "undefined") return

  const stored = localStorage.getItem(NOTIFICATIONS_KEY)
  const notifications: Notification[] = stored ? JSON.parse(stored) : []

  const notification = notifications.find((n) => n.id === notificationId)
  if (notification) {
    notification.read = true
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications))
  }
}

export function getUnreadCount(userId: string): number {
  return getNotifications(userId).filter((n) => !n.read).length
}

// Simulate email notification (in production, this would call an API)
export function sendEmailNotification(to: string, subject: string, body: string): void {
  console.log("[v0] Email notification sent:")
  console.log(`To: ${to}`)
  console.log(`Subject: ${subject}`)
  console.log(`Body: ${body}`)

  // In production, this would call your email service API
  // Example: await fetch('/api/send-email', { method: 'POST', body: JSON.stringify({ to, subject, body }) })
}
