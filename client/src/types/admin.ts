export type AdminUserOverviewItem = {
  id: string
  fullName: string
  email: string
  phone: string
  username: string
  avatarUrl: string
  role: "user" | "admin"
  joinedAt: string
  lastLoginAt: string | null
  isActive: boolean
  orderCount: number
  totalSpentUsd: number
}

export type AdminUsersDashboard = {
  users: AdminUserOverviewItem[]
  summary: {
    totalUsers: number
    activeUsers: number
    adminCount: number
    bookedUsers: number
    bookingEvents: number
    totalRevenueUsd: number
    newMembersThisMonth: number
    topRegion: string
    conversionRate: number
    estimatedPurchasesUsd: number
  }
  weeklyActivity: Array<{
    key: string
    label: string
    users: number
    bookings: number
  }>
}
