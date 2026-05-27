import type { Locale } from "../i18n"

export type OperationLocation = {
  id: string
  slug: string
  name: string
  address: string
  city: string
  country: string
  kind: "office" | "airport" | "hotel" | "delivery_zone"
  deliveryFeeUsd: number
  leadTimeMinutes: number
  isActive: boolean
  sortOrder: number
}

export type RentalAddon = {
  id: string
  code: string
  name: string
  description: string
  category: "service" | "insurance" | "comfort" | "mobility"
  amountUsd: number
  unit: "hour" | "day" | "fixed"
  minQuantity: number
  maxQuantity: number
  isActive: boolean
  isPublic: boolean
  sortOrder: number
}

export type AvailabilityConflict = {
  id: string
  vehicleSlug: string
  status: string
  pickupDate?: string
  dropoffDate?: string
  reason?: string
  title?: string
  startDate?: string
  endDate?: string
}

export type VehicleAvailability = {
  vehicleSlug: string
  pickupDate: string
  dropoffDate: string
  available: boolean
  bookingConflicts: AvailabilityConflict[]
  operationalConflicts: AvailabilityConflict[]
}

export type FleetVehicleAvailability = {
  vehicleSlug: string
  available: boolean
  bookingConflicts: AvailabilityConflict[]
  operationalConflicts: AvailabilityConflict[]
}

export type FleetAvailability = {
  pickupDate: string
  dropoffDate: string
  vehicles: FleetVehicleAvailability[]
}

export type AvailabilityQuery = {
  vehicleSlug: string
  pickupDate: string
  dropoffDate: string
  locale: Locale
}

export type AvailabilityBlockReason =
  | "maintenance"
  | "cleaning"
  | "manual_hold"
  | "damage"
  | "private_event"

export type AvailabilityBlockStatus = "scheduled" | "active" | "resolved" | "cancelled"

export type AvailabilityBlockRecord = {
  id: string
  vehicleSlug: string
  reason: AvailabilityBlockReason
  status: AvailabilityBlockStatus
  title: string
  startDate: string
  endDate: string
  notes: string
  sourceType: "manual" | "maintenance" | "damage"
  sourceId: string | null
  createdByUserId: string | null
}

export type AvailabilityBlockPayload = {
  vehicleSlug: string
  reason: AvailabilityBlockReason
  status: AvailabilityBlockStatus
  title: string
  startDate: string
  endDate: string
  notes: string
}

export type MaintenanceType =
  | "inspection"
  | "repair"
  | "detailing"
  | "tire_service"
  | "software"

export type MaintenanceStatus = "planned" | "in_progress" | "completed" | "cancelled"

export type MaintenanceRecord = {
  id: string
  vehicleSlug: string
  type: MaintenanceType
  status: MaintenanceStatus
  title: string
  vendorName: string
  odometerKm: number
  scheduledStartDate: string
  scheduledEndDate: string
  completedAt: string | null
  estimatedCostUsd: number
  actualCostUsd: number
  notes: string
  availabilityBlockId: string | null
  createdByUserId: string | null
}

export type MaintenancePayload = {
  vehicleSlug: string
  type: MaintenanceType
  status: MaintenanceStatus
  title: string
  vendorName: string
  odometerKm: number
  scheduledStartDate: string
  scheduledEndDate: string
  completedAt?: string
  estimatedCostUsd: number
  actualCostUsd: number
  notes: string
}

export type DamageSeverity = "minor" | "moderate" | "major"

export type DamageStatus = "open" | "estimated" | "in_repair" | "resolved" | "waived"

export type DamageReport = {
  id: string
  bookingId: string | null
  vehicleSlug: string
  severity: DamageSeverity
  status: DamageStatus
  description: string
  photoUrls: string[]
  repairEstimateUsd: number
  chargeToCustomerUsd: number
  reportedAt: string
  resolvedAt: string | null
  createdByUserId: string | null
}

export type DamageReportPayload = {
  bookingId: string
  vehicleSlug: string
  severity: DamageSeverity
  status: DamageStatus
  description: string
  photoUrls: string[]
  repairEstimateUsd: number
  chargeToCustomerUsd: number
  reportedAt: string
  resolvedAt?: string
}

export type PaymentProvider = "manual" | "mock" | "bank_transfer" | "cash" | "card"

export type PaymentStatus = "pending" | "authorized" | "paid" | "failed" | "refunded" | "cancelled"

export type PaymentType = "rental" | "deposit" | "refund" | "damage_charge"

export type PaymentRecord = {
  id: string
  bookingId: string
  userId: string | null
  provider: PaymentProvider
  status: PaymentStatus
  type: PaymentType
  amountUsd: number
  currency: "USD" | "RUB"
  reference: string
  notes: string
  paidAt: string | null
  createdAt: string
  updatedAt: string
}

export type CreatePaymentPayload = {
  bookingId: string
  provider: PaymentProvider
  type: PaymentType
  amountUsd: number
  markPaid: boolean
  notes: string
}
