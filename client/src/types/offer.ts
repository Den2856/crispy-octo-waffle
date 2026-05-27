export type OfferDiscountType = "percent" | "fixed"
export type OfferApplyScope = "all" | "vehicle" | "service" | "category"
export type OfferAudience = "public" | "authenticated" | "first_booking" | "returning" | "personal"

export type OfferPreview = {
  id: string
  slug: string
  title: string
  excerpt: string
  image: string
  imageAlt: string
  badge: string
  promoCode: string
  discountType: OfferDiscountType
  discountValue: number
  applyScope: OfferApplyScope
  audience: OfferAudience
  vehicleSlugs: string[]
  serviceSlugs: string[]
  minRentalDays: number
  minSubtotalUsd: number
  maxTotalUses: number | null
  maxUsesPerUser: number
  usageCount: number
  startsAt: string
  endsAt: string | null
  isActive: boolean
  isEligible: boolean
  eligibilityReason: string
}

export type Offer = OfferPreview & {
  description: string[]
  terms: string[]
  relatedOffers: OfferPreview[]
}

export type PromoValidationPayload = {
  promoCode: string
  vehicleSlug: string
  serviceSlug?: string
  rentalDays: number
  subtotalUsd: number
  locale: "ru" | "en"
}

export type PromoValidationResult = {
  valid: boolean
  message: string
  discountUsd: number
  finalTotalUsd: number
  offer: OfferPreview | null
}

export type AdminPromoCodeInput = {
  code: string
  titleRu: string
  titleEn: string
  excerptRu: string
  excerptEn: string
  descriptionRu: string
  descriptionEn: string
  image: string
  imageAltRu: string
  imageAltEn: string
  badgeRu: string
  badgeEn: string
  discountType: OfferDiscountType
  discountValue: number
  applyScope: OfferApplyScope
  audience: OfferAudience
  vehicleSlugs: string[]
  serviceSlugs: string[]
  assignedEmails: string[]
  minRentalDays: number
  minSubtotalUsd: number
  maxTotalUses: number | null
  maxUsesPerUser: number
  termsRu: string
  termsEn: string
  startsAt: string
  endsAt: string | null
  isPublished: boolean
}

export type AdminPromoCode = Offer & {
  isPublished: boolean
  assignedEmails: string[]
  assignedUserIds: string[]
  redemptions: Array<{
    userId: string | null
    email: string
    bookingId: string | null
    discountUsd: number
    redeemedAt: string
  }>
  localized: {
    title: {
      ru: string
      en: string
    }
    excerpt: {
      ru: string
      en: string
    }
    imageAlt: {
      ru: string
      en: string
    }
    badge: {
      ru: string
      en: string
    }
    description: Array<{
      ru: string
      en: string
    }>
    terms: Array<{
      ru: string
      en: string
    }>
  }
}
