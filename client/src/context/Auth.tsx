import { createContext, useContext, useEffect, useMemo, useState, type ReactNode, } from "react"
import {
  fetchCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  removeAvatar as removeAvatarRequest,
  updateAvatar as updateAvatarRequest,
  enableMfa as enableMfaRequest,
  requestDisableMfa as requestDisableMfaRequest,
  resendMfa as resendMfaRequest,
  confirmDisableMfa as confirmDisableMfaRequest,
  verifyMfa as verifyMfaRequest,
  type LoginPayload,
  type RegisterPayload,
  type VerifyMfaPayload,
} from "../api/auth"
import type { AuthUser } from "../types/auth"

type AuthStatus = "loading" | "authenticated" | "guest"

export type MfaPendingState = {
  tempToken: string
  email: string
}

type AuthContextValue = {
  status: AuthStatus
  user: AuthUser | null
  isAuthenticated: boolean
  mfaPending: MfaPendingState | null
  login: (payload: LoginPayload) => Promise<AuthUser | { mfaRequired: true; tempToken: string }>
  register: (payload: RegisterPayload) => Promise<AuthUser>
  logout: () => Promise<void>
  updateAvatar: (avatarDataUrl: string) => Promise<AuthUser>
  removeAvatar: () => Promise<AuthUser>
  refreshSession: () => Promise<void>
  enableMfa: () => Promise<void>
  requestDisableMfa: (locale?: string) => Promise<void>
  resendMfa: (locale?: string) => Promise<void>
  confirmDisableMfa: (code: string) => Promise<void>
  verifyMfa: (payload: VerifyMfaPayload) => Promise<AuthUser>
  clearMfaPending: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading")
  const [user, setUser] = useState<AuthUser | null>(null)
  const [mfaPending, setMfaPending] = useState<MfaPendingState | null>(null)

  async function refreshSession() {
    try {
      const nextUser = await fetchCurrentUser()
      setUser(nextUser)
      setStatus("authenticated")
    } catch {
      setUser(null)
      setStatus("guest")
    }
  }

  useEffect(() => {
    void refreshSession()
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      mfaPending,
      isAuthenticated: status === "authenticated" && Boolean(user),
      login: async (payload) => {
        const result = await loginRequest(payload)
        if ("mfaRequired" in result && result.mfaRequired) {
          setMfaPending({ tempToken: result.tempToken, email: payload.email })
          return result
        }
        const authUser = result as AuthUser
        setUser(authUser)
        setMfaPending(null)
        setStatus("authenticated")
        return authUser
      },
      register: async (payload) => {
        const nextUser = await registerRequest(payload)
        setUser(nextUser)
        setMfaPending(null)
        setStatus("authenticated")
        return nextUser
      },
      logout: async () => {
        await logoutRequest()
        setUser(null)
        setMfaPending(null)
        setStatus("guest")
      },
      updateAvatar: async (avatarDataUrl) => {
        const nextUser = await updateAvatarRequest(avatarDataUrl)
        setUser(nextUser)
        setStatus("authenticated")
        return nextUser
      },
      removeAvatar: async () => {
        const nextUser = await removeAvatarRequest()
        setUser(nextUser)
        setStatus("authenticated")
        return nextUser
      },
      enableMfa: async () => {
        await enableMfaRequest()
        setUser((prev) => prev ? { ...prev, mfaEnabled: true } : prev)
      },
      requestDisableMfa: async (locale?: string) => {
        await requestDisableMfaRequest(locale)
      },
      resendMfa: async (locale?: string) => {
        if (!mfaPending) {
          throw new Error("MFA session is missing.")
        }

        const result = await resendMfaRequest({
          tempToken: mfaPending.tempToken,
          locale: locale === "ru" ? "ru" : "en",
        })

        setMfaPending((current) =>
          current
            ? {
                ...current,
                tempToken: result.tempToken,
              }
            : current,
        )
      },
      confirmDisableMfa: async (code: string) => {
        await confirmDisableMfaRequest(code)
        setUser((prev) => prev ? { ...prev, mfaEnabled: false } : prev)
      },
      verifyMfa: async (payload) => {
        const nextUser = await verifyMfaRequest(payload)
        setUser(nextUser)
        setMfaPending(null)
        setStatus("authenticated")
        return nextUser
      },
      clearMfaPending: () => setMfaPending(null),
      refreshSession,
    }),
    [status, user, mfaPending],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }

  return context
}
