export type AuthUser = {
  id: string
  fullName: string
  email: string
  phone: string
  avatarUrl: string
  role: "user" | "admin"
  mfaEnabled: boolean
}
