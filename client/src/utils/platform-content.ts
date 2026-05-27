import type { Locale } from "../i18n"
import { formatCurrencyAmount } from "./currency"
import type { OfferApplyScope, OfferDiscountType, OfferPreview } from "../types/offer"
import type { PlatformServiceCategory } from "../types/platform-service"

const serviceCategoryLabels: Record<Locale, Record<PlatformServiceCategory, string>> = {
  ru: {
    rental: "Аренда",
    chauffeur: "Водитель",
    transfer: "Трансфер",
    event: "События",
    corporate: "Бизнес",
  },
  en: {
    rental: "Rental",
    chauffeur: "Chauffeur",
    transfer: "Transfer",
    event: "Events",
    corporate: "Business",
  },
}

const offerScopeLabels: Record<Locale, Record<OfferApplyScope, string>> = {
  ru: {
    all: "Весь сервис",
    vehicle: "Автомобили",
    service: "Услуги",
    category: "Категория",
  },
  en: {
    all: "All rentals",
    vehicle: "Vehicles",
    service: "Services",
    category: "Category",
  },
}

export const servicePageCopy = {
  ru: {
    listTitle: "Сервисы Luxerra",
    listMobileTitle: "Сервисы\nLuxerra",
    listDescription:
      "От ежедневной аренды до водителя, аэропортового трансфера и корпоративного доступа к автопарку.",
    loading: "Загружаем сервисы...",
    loadError: "Не удалось загрузить сервисы.",
    detailLoading: "Загружаем сервис...",
    detailError: "Не удалось загрузить сервис.",
    notFoundTitle: "Сервис не найден",
    notFoundDescription: "Проверьте ссылку или вернитесь к списку сервисов.",
    backLabel: "Назад к сервисам",
    featuredLabel: "Рекомендуем",
    pricePrefix: "от",
    requestPrice: "по запросу",
    leadTimeLabel: "Подготовка",
    leadTimeUnit: "ч",
    includedTitle: "Что входит",
    detailsTitle: "Как это работает",
    relatedVehiclesTitle: "Подходит к автомобилям",
    relatedTitle: "Другие сервисы",
    relatedMobileTitle: "Другие\nсервисы",
    exploreLabel: "Все сервисы",
    bookingLabel: "Оставить заявку",
    servicesMetric: "форматов сервиса",
    featuredMetric: "ключевых сценария",
    cityMetric: "Москва и область",
  },
  en: {
    listTitle: "Luxerra Services",
    listMobileTitle: "Luxerra\nServices",
    listDescription:
      "From daily rentals to chauffeur trips, airport transfers, and corporate access to the fleet.",
    loading: "Loading services...",
    loadError: "Unable to load services.",
    detailLoading: "Loading service...",
    detailError: "Unable to load service.",
    notFoundTitle: "Service not found",
    notFoundDescription: "Check the link or return to the services list.",
    backLabel: "Back to Services",
    featuredLabel: "Featured",
    pricePrefix: "from",
    requestPrice: "on request",
    leadTimeLabel: "Lead time",
    leadTimeUnit: "h",
    includedTitle: "What is included",
    detailsTitle: "How it works",
    relatedVehiclesTitle: "Suitable vehicles",
    relatedTitle: "More services",
    relatedMobileTitle: "More\nservices",
    exploreLabel: "All services",
    bookingLabel: "Send request",
    servicesMetric: "service formats",
    featuredMetric: "core scenarios",
    cityMetric: "Moscow region",
  },
} as const

export const offerPageCopy = {
  ru: {
    listTitle: "Промокоды Luxerra",
    listMobileTitle: "Промокоды\nLuxerra",
    listDescription:
      "Персональные, первые и условные промокоды: на конкретные автомобили, длительную аренду и выгодный первый заказ.",
    loading: "Загружаем предложения...",
    loadError: "Не удалось загрузить предложения.",
    detailLoading: "Загружаем предложение...",
    detailError: "Не удалось загрузить предложение.",
    notFoundTitle: "Предложение не найдено",
    notFoundDescription: "Проверьте ссылку или вернитесь к списку предложений.",
    backLabel: "Назад к предложениям",
    activeLabel: "Доступен",
    inactiveLabel: "Недоступен",
    promoLabel: "Промокод",
    periodLabel: "Период",
    termsTitle: "Условия",
    detailsTitle: "Описание",
    appliesToTitle: "Применяется к",
    relatedTitle: "Похожие предложения",
    relatedMobileTitle: "Похожие\nпредложения",
    exploreLabel: "Все предложения",
    bookingLabel: "Использовать при бронировании",
    noEndDate: "без даты окончания",
    offersMetric: "доступных кода",
    promoMetric: "промокоды",
    applyMetric: "сценарии аренды",
  },
  en: {
    listTitle: "Luxerra Promo Codes",
    listMobileTitle: "Luxerra\nPromo Codes",
    listDescription:
      "Personal, first-booking, and conditional promo codes for specific vehicles, long rentals, and first-order conversion.",
    loading: "Loading offers...",
    loadError: "Unable to load offers.",
    detailLoading: "Loading offer...",
    detailError: "Unable to load offer.",
    notFoundTitle: "Offer not found",
    notFoundDescription: "Check the link or return to the offers list.",
    backLabel: "Back to Offers",
    activeLabel: "Available",
    inactiveLabel: "Locked",
    promoLabel: "Promo code",
    periodLabel: "Period",
    termsTitle: "Terms",
    detailsTitle: "Details",
    appliesToTitle: "Applies to",
    relatedTitle: "Related offers",
    relatedMobileTitle: "Related\noffers",
    exploreLabel: "All offers",
    bookingLabel: "Use when booking",
    noEndDate: "no end date",
    offersMetric: "available codes",
    promoMetric: "promo codes",
    applyMetric: "rental scenarios",
  },
} as const

export function getServiceCategoryLabel(locale: Locale, category: PlatformServiceCategory) {
  return serviceCategoryLabels[locale][category]
}

export function getOfferScopeLabel(locale: Locale, scope: OfferApplyScope) {
  return offerScopeLabels[locale][scope]
}

export function formatUsd(locale: Locale, amount: number, fallback: string) {
  if (amount <= 0) {
    return fallback
  }

  return formatCurrencyAmount(amount, { locale })
}

export function formatOfferDiscount(
  locale: Locale,
  type: OfferDiscountType,
  value: number,
) {
  if (type === "percent") {
    return locale === "ru" ? `-${value}%` : `${value}% off`
  }

  return locale === "ru" ? `-${formatUsd(locale, value, "")}` : `${formatUsd(locale, value, "")} off`
}

export function formatOfferDate(locale: Locale, value: string) {
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value))
}

export function formatOfferPeriod(locale: Locale, offer: OfferPreview, noEndDateLabel: string) {
  const start = formatOfferDate(locale, offer.startsAt)
  const end = offer.endsAt ? formatOfferDate(locale, offer.endsAt) : noEndDateLabel

  return `${start} - ${end}`
}

export function getServiceBookingPath(slug: string) {
  return `/booking?service=${encodeURIComponent(slug)}`
}

export function getOfferBookingPath(slug: string) {
  return `/booking?promo=${encodeURIComponent(slug)}`
}

export function getPrettySlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ")
}
