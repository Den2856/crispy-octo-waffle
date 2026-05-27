import type { Locale } from "../i18n"
import { useVehicles, type VehiclesState } from "./useVehicles"

export type BookingVehiclesState = VehiclesState

export function useBookingVehicles(locale: Locale) {
  return useVehicles(locale)
}
