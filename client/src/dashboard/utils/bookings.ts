import type { BookingDetail, BookingStatus } from "../../types/booking"

export type BookingTimelineStep = {
  key: string
  label: string
  description: string
  date: string
  state: "completed" | "current" | "upcoming" | "cancelled"
}

const bookingStatusLabels: Record<BookingStatus, string> = {
  pending: "Request Placed",
  confirmed: "Confirmed",
  prepared: "Vehicle Prepared",
  active: "Rental Active",
  completed: "Completed",
  cancelled: "Cancelled",
}

const bookingStatusColors: Record<BookingStatus, { bg: string; text: string; border: string; gradient: string }> = {
  pending: {
    bg: "rgba(117, 81, 255, 0.14)",
    text: "#AFA3FF",
    border: "rgba(117, 81, 255, 0.28)",
    gradient: "linear-gradient(135deg, #7551FF 0%, #4318FF 100%)",
  },
  confirmed: {
    bg: "rgba(0, 117, 255, 0.14)",
    text: "#7CC5FF",
    border: "rgba(0, 117, 255, 0.24)",
    gradient: "linear-gradient(135deg, #2C8CFF 0%, #155EEF 100%)",
  },
  prepared: {
    bg: "rgba(0, 176, 155, 0.14)",
    text: "#79E2D2",
    border: "rgba(0, 176, 155, 0.24)",
    gradient: "linear-gradient(135deg, #0BA5A4 0%, #0B6E99 100%)",
  },
  active: {
    bg: "rgba(41, 204, 106, 0.14)",
    text: "#8AF0B1",
    border: "rgba(41, 204, 106, 0.24)",
    gradient: "linear-gradient(135deg, #29CC6A 0%, #138A5A 100%)",
  },
  completed: {
    bg: "rgba(71, 85, 105, 0.18)",
    text: "#FFFFFF",
    border: "rgba(148, 163, 184, 0.3)",
    gradient: "linear-gradient(135deg, #64748B 0%, #334155 100%)",
  },
  cancelled: {
    bg: "rgba(255, 92, 122, 0.14)",
    text: "#FF9CB2",
    border: "rgba(255, 92, 122, 0.24)",
    gradient: "linear-gradient(135deg, #FF5C7A 0%, #E11D48 100%)",
  },
}

const activeStatusFlow: BookingStatus[] = ["pending", "confirmed", "prepared", "active", "completed"]

export function getBookingStatusLabel(status: BookingStatus) {
  return bookingStatusLabels[status]
}

export function getBookingStatusTheme(status: BookingStatus) {
  return bookingStatusColors[status]
}

export function formatBookingDate(value: string, includeTime = false) {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: includeTime ? "numeric" : undefined,
    hour: includeTime ? "2-digit" : undefined,
    minute: includeTime ? "2-digit" : undefined,
  }).format(new Date(value))
}

export function formatBookingDateRange(pickupDate: string, dropoffDate: string) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  })

  return `${formatter.format(new Date(pickupDate))} - ${formatter.format(new Date(dropoffDate))}`
}

export function getBookingTimeline(detail: BookingDetail): BookingTimelineStep[] {
  const cancelled = detail.status === "cancelled"
  const currentIndex = activeStatusFlow.indexOf(cancelled ? "pending" : detail.status)

  const steps = [
    {
      key: "pending",
      label: "Request Placed",
      description: "Luxerra received your request",
      date: detail.createdAt,
    },
    {
      key: "confirmed",
      label: "Booking Confirmed",
      description: "Manager confirmed the booking",
      date: detail.updatedAt,
    },
    {
      key: "prepared",
      label: "Vehicle Prepared",
      description: "Vehicle is being prepared for delivery",
      date: detail.updatedAt,
    },
    {
      key: "active",
      label: "Rental Active",
      description: "Rental window is active",
      date: detail.pickupDate,
    },
    {
      key: "completed",
      label: "Completed",
      description: "Trip has been completed",
      date: detail.dropoffDate,
    },
  ] as const

  return steps.map((step, index) => {
    let state: BookingTimelineStep["state"] = "upcoming"

    if (cancelled) {
      state = index === 0 ? "completed" : "cancelled"
    } else if (index < currentIndex) {
      state = "completed"
    } else if (index === currentIndex) {
      state = detail.status === "completed" ? "completed" : "current"
    }

    return {
      ...step,
      state,
      date: formatBookingDate(step.date, true),
    }
  })
}
