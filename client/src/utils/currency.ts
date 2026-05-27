import type { Locale } from "../i18n"
import type { AppSettings, BillingCurrency } from "../types/settings"

export const defaultCurrencySettings: AppSettings = {
  billingCurrency: "USD",
  rubExchangeRate: 92,
  updatedAt: null,
}

let activeCurrencySettings = defaultCurrencySettings

export function setActiveCurrencySettings(settings: AppSettings) {
  activeCurrencySettings = {
    billingCurrency: settings.billingCurrency === "RUB" ? "RUB" : "USD",
    rubExchangeRate: Math.max(1, Number(settings.rubExchangeRate) || defaultCurrencySettings.rubExchangeRate),
    updatedAt: settings.updatedAt || null,
  }
}

export function getActiveCurrencySettings() {
  return activeCurrencySettings
}

export function convertUsdAmount(
  amountUsd: number,
  settings: AppSettings = activeCurrencySettings,
) {
  const safeAmount = Number.isFinite(amountUsd) ? amountUsd : 0

  if (settings.billingCurrency === "RUB") {
    return safeAmount * Math.max(1, settings.rubExchangeRate)
  }

  return safeAmount
}

export function getCurrencyCode(settings: AppSettings = activeCurrencySettings): BillingCurrency {
  return settings.billingCurrency === "RUB" ? "RUB" : "USD"
}

export function formatCurrencyAmount(
  amountUsd: number,
  options: {
    locale?: Locale
    compact?: boolean
    settings?: AppSettings
  } = {},
) {
  const settings = options.settings || activeCurrencySettings
  const currency = getCurrencyCode(settings)
  const locale = options.locale === "ru" || currency === "RUB" ? "ru-RU" : "en-US"
  const value = convertUsdAmount(amountUsd, settings)

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    notation: options.compact ? "compact" : "standard",
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDailyCurrencyAmount(amountUsd: number, locale: Locale) {
  const formattedAmount = formatCurrencyAmount(amountUsd, { locale })

  return locale === "ru" ? `${formattedAmount}/день` : `${formattedAmount}/day`
}

export function formatFromCurrencyAmount(amountUsd: number, locale: Locale, fallback: string) {
  if (amountUsd <= 0) {
    return fallback
  }

  const formattedAmount = formatCurrencyAmount(amountUsd, { locale })
  return locale === "ru" ? `от ${formattedAmount}/день` : `from ${formattedAmount}/day`
}
