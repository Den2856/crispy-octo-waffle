import type { AdminBookingListItem, BookingCalendarData, BookingDetail, BookingResult, BookingStatus, CreateBookingPayload, FleetVehicleStatusData, LoyaltyBillingData, UserBookingDashboard, } from "../types/booking"
import { requestJson } from "./request"

export function createBooking(payload: CreateBookingPayload) {
  return requestJson<BookingResult>("/api/bookings", {
    body: payload,
  })
}


export function getMyBookingDashboard(signal?: AbortSignal) {
  return requestJson<UserBookingDashboard>("/api/bookings/me/dashboard", {
    method: "GET",
    signal,
  })
}

export function getLoyaltyBilling(signal?: AbortSignal) {
  return requestJson<LoyaltyBillingData>("/api/bookings/me/loyalty", {
    method: "GET",
    signal,
  })
}

export function getBookingCalendar(signal?: AbortSignal) {
  return requestJson<BookingCalendarData>("/api/bookings/calendar", {
    method: "GET",
    signal,
  })
}

export function getFleetVehicleStatus(signal?: AbortSignal) {
  return requestJson<FleetVehicleStatusData>("/api/bookings/admin/fleet", {
    method: "GET",
    signal,
  })
}

export function getBookingDetail(bookingId: string, signal?: AbortSignal) {
  return requestJson<BookingDetail>(`/api/bookings/${bookingId}`, {
    method: "GET",
    signal,
  })
}

export function getAdminBookings(signal?: AbortSignal) {
  return requestJson<AdminBookingListItem[]>("/api/bookings/admin", {
    method: "GET",
    signal,
  })
}

export function updateBookingStatus(bookingId: string, status: BookingStatus) {
  return requestJson<BookingDetail>(`/api/bookings/${bookingId}/status`, {
    method: "PATCH",
    body: {
      status,
    },
  })
}

export function updateBookingSchedule(bookingId: string, pickupDate: string, dropoffDate: string) {
  return requestJson<BookingDetail>(`/api/bookings/${bookingId}/schedule`, {
    method: "PATCH",
    body: {
      pickupDate,
      dropoffDate,
    },
  })
}
