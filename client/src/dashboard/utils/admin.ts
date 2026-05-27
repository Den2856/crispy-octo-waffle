import { formatCurrencyAmount } from "../../utils/currency"

export function formatAdminDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value))
}

export function formatShortNumber(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: value >= 1_000 ? 1 : 0,
  }).format(value)
}

export function formatShortCurrency(value: number) {
  return formatCurrencyAmount(value, {
    compact: value >= 1_000,
  })
}
