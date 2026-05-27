import type { Locale } from "../i18n"
import type { AdminPromoCode, AdminPromoCodeInput, Offer, OfferPreview, PromoValidationPayload, PromoValidationResult } from "../types/offer"
import { request, requestJson } from "./request"

export function fetchOffers(locale: Locale, signal?: AbortSignal) {
  return request<OfferPreview[]>("/api/offers", locale, signal)
}

export function fetchOffer(slug: string, locale: Locale, signal?: AbortSignal) {
  return request<Offer>(`/api/offers/${slug}`, locale, signal)
}

export function validatePromoCode(payload: PromoValidationPayload, signal?: AbortSignal) {
  return requestJson<PromoValidationResult>("/api/offers/validate", {
    body: payload,
    signal,
  })
}

export function getAdminPromoCodes(signal?: AbortSignal) {
  return requestJson<AdminPromoCode[]>("/api/offers/admin", {
    method: "GET",
    signal,
  })
}

export function createAdminPromoCode(payload: AdminPromoCodeInput) {
  return requestJson<AdminPromoCode>("/api/offers/admin", {
    body: payload,
  })
}

export function updateAdminPromoCode(offerId: string, payload: AdminPromoCodeInput) {
  return requestJson<AdminPromoCode>(`/api/offers/admin/${offerId}`, {
    method: "PATCH",
    body: payload,
  })
}

export function deleteAdminPromoCode(offerId: string) {
  return requestJson<{ id: string }>(`/api/offers/admin/${offerId}`, {
    method: "DELETE",
  })
}
