import type { Locale } from "../i18n"
import type { VehicleCard, VehicleDetail } from "../types/vehicle"
import { request } from "./request"

export function fetchVehicles(locale: Locale, signal?: AbortSignal) {
  return request<VehicleCard[]>("/api/vehicles", locale, signal)
}

export function fetchFeaturedVehicles(locale: Locale, signal?: AbortSignal) {
  return request<VehicleCard[]>("/api/vehicles/featured", locale, signal)
}

export function fetchVehicle(slug: string, locale: Locale, signal?: AbortSignal) {
  return request<VehicleDetail>(`/api/vehicles/${slug}`, locale, signal)
}
