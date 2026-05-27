import { requestJson } from "./request"
import type { AppSettings, UpdateAppSettingsPayload } from "../types/settings"

export function fetchPublicSettings(signal?: AbortSignal) {
  return requestJson<AppSettings>("/api/settings/public", {
    method: "GET",
    signal,
  })
}

export function fetchAdminSettings(signal?: AbortSignal) {
  return requestJson<AppSettings>("/api/settings/admin", {
    method: "GET",
    signal,
  })
}

export function updateAdminSettings(payload: UpdateAppSettingsPayload) {
  return requestJson<AppSettings>("/api/settings/admin", {
    method: "PATCH",
    body: payload,
  })
}
