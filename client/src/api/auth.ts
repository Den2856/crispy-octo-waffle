import type { Locale } from "../i18n"
import type { AuthUser } from "../types/auth"
import { requestJson } from "./request"

export type RegisterPayload = {
  fullName: string
  email: string
  password: string
}

export type LoginPayload = {
  email: string
  password: string
  locale?: Locale
}

export type ForgotPasswordPayload = {
  email: string
  locale: Locale
}

export type ResetPasswordPayload = {
  password: string
}

export type MfaRequiredResponse = {
  mfaRequired: true
  tempToken: string
}

export type VerifyMfaPayload = {
  tempToken: string
  code: string
}

export type ResendMfaPayload = {
  tempToken: string
  locale?: Locale
}

export type ResendMfaResponse = {
  tempToken: string
}

export function fetchCurrentUser(signal?: AbortSignal) {
  return requestJson<AuthUser>("/api/auth/me", {
    method: "GET",
    signal,
  })
}

export function register(payload: RegisterPayload) {
  return requestJson<AuthUser>("/api/auth/register", {
    body: payload,
  })
}

export function login(payload: LoginPayload) {
  return requestJson<AuthUser | MfaRequiredResponse>("/api/auth/login", {
    body: payload,
    timeoutMs: 18_000,
  })
}

export function logout() {
  return requestJson<null>("/api/auth/logout", {
    body: {},
  })
}

export function forgotPassword(payload: ForgotPasswordPayload) {
  return requestJson<null>("/api/auth/forgot-password", {
    body: payload,
  })
}

export function resetPassword(token: string, payload: ResetPasswordPayload) {
  return requestJson<AuthUser>(`/api/auth/reset-password/${token}`, {
    body: payload,
  })
}

export function updateAvatar(avatarDataUrl: string) {
  return requestJson<AuthUser>("/api/auth/me/avatar", {
    method: "PATCH",
    body: {
      avatarDataUrl,
    },
  })
}

export function removeAvatar() {
  return requestJson<AuthUser>("/api/auth/me/avatar", {
    method: "PATCH",
    body: {
      avatarDataUrl: "",
    },
  })
}

export function verifyMfa(payload: VerifyMfaPayload) {
  return requestJson<AuthUser>("/api/auth/verify-mfa", {
    body: payload,
  })
}

export function resendMfa(payload: ResendMfaPayload) {
  return requestJson<ResendMfaResponse>("/api/auth/resend-mfa", {
    body: payload,
    timeoutMs: 18_000,
  })
}

export function enableMfa() {
  return requestJson<{ mfaEnabled: boolean }>("/api/auth/enable-mfa", {
    body: {},
  })
}

export function requestDisableMfa(locale?: string) {
  return requestJson<null>("/api/auth/request-disable-mfa", {
    body: { locale: locale || "en" },
  })
}

export function confirmDisableMfa(code: string) {
  return requestJson<{ mfaEnabled: boolean }>("/api/auth/confirm-disable-mfa", {
    body: { code },
  })
}
