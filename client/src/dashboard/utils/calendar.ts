import type { BookingCalendarItem } from "../../types/booking"

export type CalendarWeekSegment = {
  booking: BookingCalendarItem
  startColumn: number
  span: number
  slot: number
}

function startOfDay(value: Date) {
  const next = new Date(value)
  next.setHours(0, 0, 0, 0)
  return next
}

function addDays(value: Date, amount: number) {
  const next = new Date(value)
  next.setDate(next.getDate() + amount)
  return next
}

export function addCalendarDays(value: Date, amount: number) {
  return addDays(value, amount)
}

function differenceInCalendarDays(start: Date, end: Date) {
  const millisecondsPerDay = 1000 * 60 * 60 * 24
  return Math.round((end.getTime() - start.getTime()) / millisecondsPerDay)
}

function getWeekStart(value: Date) {
  return addDays(value, -value.getDay())
}

function getWeekEnd(value: Date) {
  return addDays(getWeekStart(value), 6)
}

function overlapsRange(startA: Date, endA: Date, startB: Date, endB: Date) {
  return startA <= endB && endA >= startB
}

export function getCalendarWeeks(viewDate: Date) {
  const monthStart = startOfDay(new Date(viewDate.getFullYear(), viewDate.getMonth(), 1))
  const monthEnd = startOfDay(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0))
  const gridStart = getWeekStart(monthStart)
  const gridEnd = getWeekEnd(monthEnd)
  const weeks: Date[][] = []

  let cursor = new Date(gridStart)

  while (cursor <= gridEnd) {
    const week: Date[] = []

    for (let index = 0; index < 7; index += 1) {
      week.push(new Date(cursor))
      cursor = addDays(cursor, 1)
    }

    weeks.push(week)
  }

  return weeks
}

export function getCalendarWeekSegments(bookings: BookingCalendarItem[], weeks: Date[][]) {
  return weeks.map((week) => {
    const weekStart = startOfDay(week[0])
    const weekEnd = startOfDay(week[6])

    const segments = bookings
      .map((booking) => {
        const bookingStart = startOfDay(new Date(booking.pickupDate))
        const bookingEnd = startOfDay(new Date(booking.dropoffDate))

        if (!overlapsRange(bookingStart, bookingEnd, weekStart, weekEnd)) {
          return null
        }

        const segmentStart = bookingStart < weekStart ? weekStart : bookingStart
        const segmentEnd = bookingEnd > weekEnd ? weekEnd : bookingEnd
        const startColumn = differenceInCalendarDays(weekStart, segmentStart)
        const span = differenceInCalendarDays(segmentStart, segmentEnd) + 1

        return {
          booking,
          startColumn,
          span,
        }
      })
      .filter((segment): segment is NonNullable<typeof segment> => Boolean(segment))
      .sort((left, right) => {
        if (left.startColumn !== right.startColumn) {
          return left.startColumn - right.startColumn
        }

        if (left.span !== right.span) {
          return right.span - left.span
        }

        return new Date(left.booking.pickupDate).getTime() - new Date(right.booking.pickupDate).getTime()
      })

    const slotBoundaries: number[] = []

    return segments.map((segment) => {
      const segmentEndColumn = segment.startColumn + segment.span - 1
      let slot = 0

      while (slotBoundaries[slot] !== undefined && segment.startColumn <= slotBoundaries[slot]) {
        slot += 1
      }

      slotBoundaries[slot] = segmentEndColumn

      return {
        ...segment,
        slot,
      } satisfies CalendarWeekSegment
    })
  })
}

export function formatCalendarMonthLabel(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(value)
}

export function formatCalendarDayLabel(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
  }).format(value)
}

export function formatTimelineMonthDay(value: string) {
  const date = new Date(value)

  return {
    weekday: new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date),
    day: new Intl.DateTimeFormat("en-US", { day: "2-digit" }).format(date),
  }
}

export function formatCalendarRangeLabel(start: string, end: string) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })
  const startDate = new Date(start)
  const endDate = new Date(end)

  return `${formatter.format(startDate)} - ${formatter.format(endDate)}`
}

export function formatCalendarCompactDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(value))
}

export function isSameCalendarDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

export function addCalendarMonths(value: Date, amount: number) {
  return new Date(value.getFullYear(), value.getMonth() + amount, 1)
}

export function isDateInCurrentMonth(value: Date, currentMonth: Date) {
  return value.getFullYear() === currentMonth.getFullYear() && value.getMonth() === currentMonth.getMonth()
}

export function bookingOverlapsMonth(booking: BookingCalendarItem, monthDate: Date) {
  const monthStart = startOfDay(new Date(monthDate.getFullYear(), monthDate.getMonth(), 1))
  const monthEnd = startOfDay(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0))
  const bookingStart = startOfDay(new Date(booking.pickupDate))
  const bookingEnd = startOfDay(new Date(booking.dropoffDate))

  return overlapsRange(bookingStart, bookingEnd, monthStart, monthEnd)
}
