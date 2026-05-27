import { requestJson } from "./request"

export type PaymentCardBrand = "visa" | "mastercard" | "mir" | "amex" | "unknown"
export type PaymentCardProvider = "mock_tokenized" | "yookassa" | "cloudpayments" | "sber" | "tbank"

export type PaymentCard = {
  id: string
  userId: string
  provider: PaymentCardProvider
  brand: PaymentCardBrand
  last4: string
  holderName: string
  expiryMonth: number
  expiryYear: number
  isDefault: boolean
  status: "active" | "disabled"
  consentAcceptedAt: string
  privacyPolicyVersion: string
  createdAt: string
  updatedAt: string
}

export type CreatePaymentCardPayload = {
  provider: PaymentCardProvider
  providerCardToken: string
  brand: PaymentCardBrand
  last4: string
  holderName: string
  expiryMonth: number
  expiryYear: number
  makeDefault: boolean
  consentAccepted: boolean
}

export function getMyPaymentCards(signal?: AbortSignal) {
  return requestJson<PaymentCard[]>("/api/payment-cards/me", {
    method: "GET",
    signal,
  })
}

export function createPaymentCard(payload: CreatePaymentCardPayload) {
  return requestJson<PaymentCard>("/api/payment-cards", {
    body: payload,
  })
}

export function setDefaultPaymentCard(cardId: string) {
  return requestJson<PaymentCard>(`/api/payment-cards/${cardId}/default`, {
    method: "PATCH",
  })
}

export function deletePaymentCard(cardId: string) {
  return requestJson<{ id: string }>(`/api/payment-cards/${cardId}`, {
    method: "DELETE",
  })
}
