import type { Locale } from "../i18n"
import type { VehicleRate } from "../types/vehicle"
import { formatCurrencyAmount } from "./currency"

export type BookingQuote = {
  rateKey: string
  dailyRateUsd: number
  rentalDays: number
  totalAmountUsd: number
}

const bookingRateRules = [
  {
    key: "thirty-plus-days",
    minDays: 30,
  },
  {
    key: "seven-to-fourteen-days",
    minDays: 7,
  },
  {
    key: "one-day",
    minDays: 1,
  },
] as const

function toDateInputValue(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

export function getTodayValue() {
  return toDateInputValue(new Date())
}

export function getTomorrowValue() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return toDateInputValue(date)
}

export function getNextDateValue(value: string) {
  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return getTomorrowValue()
  }

  date.setDate(date.getDate() + 1)
  return toDateInputValue(date)
}

export function getRentalDays(pickupDateValue: string, dropoffDateValue: string) {
  const pickupDate = new Date(`${pickupDateValue}T00:00:00`)
  const dropoffDate = new Date(`${dropoffDateValue}T00:00:00`)

  if (Number.isNaN(pickupDate.getTime()) || Number.isNaN(dropoffDate.getTime())) {
    return 1
  }

  const millisecondsPerDay = 1000 * 60 * 60 * 24
  const differenceInMilliseconds = dropoffDate.getTime() - pickupDate.getTime()

  return Math.max(1, Math.ceil(differenceInMilliseconds / millisecondsPerDay))
}

function getBookingRateForRentalDays(rates: VehicleRate[], rentalDays: number) {
  const normalizedRates = rates.filter((rate) => Number.isFinite(rate.amount) && rate.amount > 0)
  const safeRentalDays = Math.max(1, rentalDays)

  for (const rule of bookingRateRules) {
    if (safeRentalDays >= rule.minDays) {
      const rate = normalizedRates.find((item) => item.key === rule.key)

      if (rate) {
        return rate
      }
    }
  }

  const dailyRate = normalizedRates.find((rate) => rate.unit === "day")

  if (dailyRate) {
    return dailyRate
  }

  return normalizedRates.find(
    (rate) =>
      rate.unit === "fixed" &&
      rate.key.toLowerCase().includes("day") &&
      !rate.key.toLowerCase().includes("deposit")
  ) || null
}

export function calculateBookingQuoteFromRates( rates: VehicleRate[], rentalDays: number ): BookingQuote | null {
  
  const safeRentalDays = Math.max(1, rentalDays)
  const rate = getBookingRateForRentalDays(rates, safeRentalDays)

  if (!rate) {
    return null
  }

  return {
    rateKey: rate.key,
    dailyRateUsd: rate.amount,
    rentalDays: safeRentalDays,
    totalAmountUsd: rate.amount * safeRentalDays,
  }
}

export function formatUsd(amount: number) {
  return formatCurrencyAmount(amount)
}

export function formatRentalDaysLabel(rentalDays: number, locale: Locale) {
  if (locale === "ru") {
    const lastDigit = rentalDays % 10
    const lastTwoDigits = rentalDays % 100
    const unit =
      lastDigit === 1 && lastTwoDigits !== 11
        ? "день"
        : lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)
          ? "дня"
          : "дней"

    return `${rentalDays} ${unit}`
  }

  return `${rentalDays} rental day${rentalDays === 1 ? "" : "s"}`
}

export function formatBookingDateLabel(value: string, locale: Locale) {
  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date)
}
