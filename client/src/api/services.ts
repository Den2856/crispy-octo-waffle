import type { Locale } from "../i18n"
import type { PlatformService, PlatformServicePreview } from "../types/platform-service"
import { request } from "./request"

export function fetchPlatformServices(locale: Locale, signal?: AbortSignal) {
  return request<PlatformServicePreview[]>("/api/services", locale, signal)
}

export function fetchPlatformService(slug: string, locale: Locale, signal?: AbortSignal) {
  return request<PlatformService>(`/api/services/${slug}`, locale, signal)
}
