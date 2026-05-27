import type {
  AvailabilityBlockPayload,
  AvailabilityBlockRecord,
  AvailabilityQuery,
  CreatePaymentPayload,
  DamageReport,
  DamageReportPayload,
  FleetAvailability,
  MaintenancePayload,
  MaintenanceRecord,
  OperationLocation,
  PaymentRecord,
  PaymentStatus,
  RentalAddon,
  VehicleAvailability,
} from "../types/operations"
import { requestJson } from "./request"

function encodeQuery(params: Record<string, string>) {
  return new URLSearchParams(params).toString()
}

export function fetchLocations(locale: AvailabilityQuery["locale"], signal?: AbortSignal) {
  return requestJson<OperationLocation[]>("/api/operations/locations", {
    method: "GET",
    locale,
    signal,
  })
}

export function fetchRentalAddons(locale: AvailabilityQuery["locale"], signal?: AbortSignal) {
  return requestJson<RentalAddon[]>("/api/operations/addons", {
    method: "GET",
    locale,
    signal,
  })
}

export function checkVehicleAvailability(query: AvailabilityQuery, signal?: AbortSignal) {
  return requestJson<VehicleAvailability>(
    `/api/operations/availability?${encodeQuery({
      vehicleSlug: query.vehicleSlug,
      pickupDate: query.pickupDate,
      dropoffDate: query.dropoffDate,
    })}`,
    {
      method: "GET",
      locale: query.locale,
      signal,
    },
  )
}

export function checkFleetAvailability(
  query: Pick<AvailabilityQuery, "pickupDate" | "dropoffDate" | "locale">,
  signal?: AbortSignal,
) {
  return requestJson<FleetAvailability>(
    `/api/operations/availability/fleet?${encodeQuery({
      pickupDate: query.pickupDate,
      dropoffDate: query.dropoffDate,
    })}`,
    {
      method: "GET",
      locale: query.locale,
      signal,
    },
  )
}

export function fetchAdminAvailabilityBlocks(signal?: AbortSignal) {
  return requestJson<AvailabilityBlockRecord[]>("/api/operations/admin/availability-blocks", {
    method: "GET",
    signal,
  })
}

export function createAvailabilityBlock(payload: AvailabilityBlockPayload) {
  return requestJson<AvailabilityBlockRecord>("/api/operations/admin/availability-blocks", {
    body: payload,
  })
}

export function updateAvailabilityBlock(blockId: string, payload: Partial<AvailabilityBlockPayload>) {
  return requestJson<AvailabilityBlockRecord>(`/api/operations/admin/availability-blocks/${blockId}`, {
    method: "PATCH",
    body: payload,
  })
}

export function deleteAvailabilityBlock(blockId: string) {
  return requestJson<{ deleted: boolean }>(`/api/operations/admin/availability-blocks/${blockId}`, {
    method: "DELETE",
  })
}

export function fetchAdminMaintenanceRecords(signal?: AbortSignal) {
  return requestJson<MaintenanceRecord[]>("/api/operations/admin/maintenance-records", {
    method: "GET",
    signal,
  })
}

export function createMaintenanceRecord(payload: MaintenancePayload) {
  return requestJson<MaintenanceRecord>("/api/operations/admin/maintenance-records", {
    body: payload,
  })
}

export function updateMaintenanceRecord(maintenanceId: string, payload: Partial<MaintenancePayload>) {
  return requestJson<MaintenanceRecord>(`/api/operations/admin/maintenance-records/${maintenanceId}`, {
    method: "PATCH",
    body: payload,
  })
}

export function fetchAdminDamageReports(signal?: AbortSignal) {
  return requestJson<DamageReport[]>("/api/operations/admin/damage-reports", {
    method: "GET",
    signal,
  })
}

export function createDamageReport(payload: DamageReportPayload) {
  return requestJson<DamageReport>("/api/operations/admin/damage-reports", {
    body: payload,
  })
}

export function updateDamageReport(reportId: string, payload: Partial<DamageReportPayload>) {
  return requestJson<DamageReport>(`/api/operations/admin/damage-reports/${reportId}`, {
    method: "PATCH",
    body: payload,
  })
}

export function fetchAdminPayments(signal?: AbortSignal) {
  return requestJson<PaymentRecord[]>("/api/payments/admin", {
    method: "GET",
    signal,
  })
}

export function createPayment(payload: CreatePaymentPayload) {
  return requestJson<PaymentRecord>("/api/payments", {
    body: payload,
  })
}

export function updatePayment(paymentId: string, payload: { status: PaymentStatus; notes: string }) {
  return requestJson<PaymentRecord>(`/api/payments/${paymentId}`, {
    method: "PATCH",
    body: payload,
  })
}
