export type BillingCurrency = "USD" | "RUB"

export type AppSettings = {
  billingCurrency: BillingCurrency
  rubExchangeRate: number
  updatedAt: string | null
}

export type UpdateAppSettingsPayload = {
  billingCurrency: BillingCurrency
  rubExchangeRate: number
}
