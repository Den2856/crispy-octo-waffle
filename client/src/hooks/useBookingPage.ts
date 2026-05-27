import { useEffect, useMemo, type FormEvent, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { createBooking } from "../api/bookings"
import { validatePromoCode } from "../api/offers"
import {
  checkFleetAvailability,
  checkVehicleAvailability,
  fetchLocations,
  fetchRentalAddons,
} from "../api/operations"
import { useAuth } from "../context/Auth"
import { useVehicles } from "./useVehicles"
import { useI18n, type Locale } from "../i18n"
import type { FleetAvailability, OperationLocation, RentalAddon } from "../types/operations"
import type { PromoValidationResult } from "../types/offer"
import type { VehicleCard } from "../types/vehicle"
import { calculateBookingQuoteFromRates } from "../utils/booking"
import { formatCurrencyAmount } from "../utils/currency"

type BookingState = {
  status: "idle" | "checking" | "submitting" | "success" | "error"
  message: string
}

type BookingForm = {
  fullName: string
  vehicleSlug: string
  pickupDate: string
  dropoffDate: string
  pickupLocationSlug: string
  dropoffLocationSlug: string
  addonCodes: string[]
  promoCode: string
}

type OperationsState = {
  status: "loading" | "success" | "error"
  locations: OperationLocation[]
  addons: RentalAddon[]
}

type PromoState = {
  status: "idle" | "checking" | "success" | "error"
  message: string
  result: PromoValidationResult | null
  subtotalUsd: number
  promoCode: string
}

type FleetAvailabilityState = {
  status: "idle" | "loading" | "success" | "error"
  pickupDate: string
  dropoffDate: string
  result: FleetAvailability | null
}

export type BookingCopy = {
  title: string
  titleStrong: string
  description: string
  locationPrefix: string
  locationFallback: string
  summaryTitle: string
  poweredBy: string
  activeMode: string
  buyMode: string
  sellMode: string
  allCars: string
  selectedVehicleFallback: string
  loadingVehicles: string
  loadVehiclesError: string
  loadingOperations: string
  loadOperationsError: string
  noAddons: string
  assistantPrompt: string
  progressIdle: string
  progressChecking: string
  progressSuccess: string
  availabilityFilterLoading: string
  noAvailableVehiclesForDates: string
  unavailableDatesLabel: string
  submitIdle: string
  submitChecking: string
  submitLoading: string
  privacyPrefix: string
  privacyLabel: string
  privacySuffix: string
  authSignedIn: string
  authPrompt: string
  authLinkLabel: string
  registerLinkLabel: string
  promoHint: string
  promoApplied: string
  promoRequired: string
  applyPromo: string
  checkingPromo: string
  removePromo: string
  metrics: {
    term: string
    rate: string
    services: string
  }
  sections: {
    station: string
    dates: string
    car: string
    safe: string
  }
  fields: {
    fullName: string
    vehicle: string
    pickupLocation: string
    dropoffLocation: string
    pickupDate: string
    dropoffDate: string
    promoCode: string
  }
  placeholders: {
    fullName: string
    promoCode: string
  }
  summary: {
    base: string
    delivery: string
    addons: string
    promo: string
    total: string
    days: string
    day: string
    selectedAddons: string
    included: string
  }
  validation: {
    datesInvalid: string
    availabilityUnavailable: string
    submitError: string
  }
}

export type BookingOption = {
  value: string
  label: string
}

export type BookingVehicleOption = BookingOption & {
  imageSrc: string
  imageAlt: string
  detail: string
  priceLabel: string
}

export type BookingLocationOption = BookingOption & {
  description: string
  meta: string
}

export type BookingImage = {
  src: string
  alt: string
}

function toDateInputValue(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function getTodayValue() {
  return toDateInputValue(new Date())
}

function getTomorrowValue() {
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

function formatBookingDateLabel(value: string, locale: Locale) {
  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date)
}

function formatBookingDateTitle(value: string, locale: Locale) {
  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    weekday: "long",
  }).format(date)
}

export function formatUsd(amount: number) {
  return formatCurrencyAmount(amount)
}

function getRentalDays(pickupDate: string, dropoffDate: string) {
  const pickup = new Date(`${pickupDate}T00:00:00`)
  const dropoff = new Date(`${dropoffDate}T00:00:00`)

  if (Number.isNaN(pickup.getTime()) || Number.isNaN(dropoff.getTime()) || dropoff <= pickup) {
    return 1
  }

  const millisecondsPerDay = 1000 * 60 * 60 * 24
  return Math.max(1, Math.ceil((dropoff.getTime() - pickup.getTime()) / millisecondsPerDay))
}

function parseDateInput(value: string) {
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

function parseApiDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function doDateRangesOverlap(
  leftStart: Date,
  leftEnd: Date,
  rightStart: Date,
  rightEnd: Date,
) {
  return leftStart < rightEnd && leftEnd > rightStart
}

function isVehicleUnavailableForRange(vehicle: VehicleCard, pickupDate: string, dropoffDate: string) {
  const pickup = parseDateInput(pickupDate)
  const dropoff = parseDateInput(dropoffDate)

  if (!pickup || !dropoff || dropoff <= pickup) {
    return false
  }

  return (vehicle.unavailableWindows || []).some((window) => {
    const start = parseApiDate(window.startDate)
    const end = parseApiDate(window.endDate)

    return Boolean(start && end && doDateRangesOverlap(pickup, dropoff, start, end))
  })
}

function formatUnavailableWindowLabel(
  window: VehicleCard["unavailableWindows"][number],
  locale: Locale,
) {
  const start = parseApiDate(window.startDate)
  const end = parseApiDate(window.endDate)
  const formatter = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    day: "2-digit",
    month: "2-digit",
  })

  if (!start || !end) {
    return ""
  }

  return `${formatter.format(start)} - ${formatter.format(end)}`
}

export function getAddonQuantity(addon: RentalAddon, rentalDays: number) {
  if (addon.unit === "day") {
    return Math.min(addon.maxQuantity, Math.max(addon.minQuantity || 1, rentalDays))
  }

  if (addon.unit === "hour") {
    return Math.max(addon.minQuantity || 1, 1)
  }

  return 1
}

export function getAddonUnitLabel(addon: RentalAddon, locale: Locale) {
  if (addon.unit === "hour") {
    return locale === "ru" ? "час" : "hr"
  }

  if (addon.unit === "day") {
    return locale === "ru" ? "день" : "day"
  }

  return locale === "ru" ? "услуга" : "fixed"
}

export function getRearVehicleImage(vehicle: VehicleCard | null): BookingImage {
  const rearImage =
    vehicle?.gallery?.find((image) => /rear/i.test(image.src)) ||
    vehicle?.gallery?.[1] ||
    vehicle?.gallery?.[0]

  return {
    src: rearImage?.src || vehicle?.image || "/hero.png",
    alt: rearImage?.alt || vehicle?.imageAlt || "",
  }
}

function buildCategoryOptions(vehicles: VehicleCard[], copy: BookingCopy): BookingOption[] {
  const uniqueTypes = Array.from(new Set(vehicles.map((vehicle) => vehicle.carType).filter(Boolean)))

  return [
    {
      value: "all",
      label: copy.allCars,
    },
    ...uniqueTypes.map((type) => ({
      value: type,
      label: type,
    })),
  ]
}

export function useBookingPage() {
  
  const { locale, t } = useI18n()
  const copy = t<BookingCopy>("booking")
  const { user, isAuthenticated, logout } = useAuth()
  const [searchParams] = useSearchParams()
  const requestedVehicleSlug = searchParams.get("vehicle") || searchParams.get("vehicleSlug") || ""
  const todayValue = getTodayValue()
  const vehiclesState = useVehicles(locale)

  const [activeCategory, setActiveCategory] = useState("all")
  const [form, setForm] = useState<BookingForm>({
    fullName: "",
    vehicleSlug: requestedVehicleSlug,
    pickupDate: "",
    dropoffDate: "",
    pickupLocationSlug: "",
    dropoffLocationSlug: "",
    addonCodes: [],
    promoCode: searchParams.get("promo") || "",
  })

  const [operationsState, setOperationsState] = useState<OperationsState>({
    status: "loading",
    locations: [],
    addons: [],
  })

  const [bookingState, setBookingState] = useState<BookingState>({
    status: "idle",
    message: "",
  })

  const [promoState, setPromoState] = useState<PromoState>({
    status: "idle",
    message: "",
    result: null,
    subtotalUsd: 0,
    promoCode: "",
  })
  const [fleetAvailabilityState, setFleetAvailabilityState] = useState<FleetAvailabilityState>({
    status: "idle",
    pickupDate: "",
    dropoffDate: "",
    result: null,
  })
  const [vehicleSwapKey, setVehicleSwapKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    setOperationsState((current) => ({
      ...current,
      status: current.locations.length || current.addons.length ? "success" : "loading",
    }))

    void Promise.all([
      fetchLocations(locale, controller.signal),
      fetchRentalAddons(locale, controller.signal),
    ])
      .then(([locations, addons]) => {
        setOperationsState({
          status: "success",
          locations,
          addons,
        })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        console.error(error)
        setOperationsState((current) => ({
          ...current,
          status: current.locations.length || current.addons.length ? "success" : "error",
        }))
      })

    return () => controller.abort()
  }, [locale])

  useEffect(() => {
    if (!vehiclesState.data.length) {
      return
    }

    setForm((current) => {
      if (
        requestedVehicleSlug &&
        current.vehicleSlug !== requestedVehicleSlug &&
        vehiclesState.data.some((vehicle) => vehicle.slug === requestedVehicleSlug)
      ) {
        return {
          ...current,
          vehicleSlug: requestedVehicleSlug,
        }
      }

      if (current.vehicleSlug && vehiclesState.data.some((vehicle) => vehicle.slug === current.vehicleSlug)) {
        return current
      }

      return {
        ...current,
        vehicleSlug: vehiclesState.data[0].slug,
      }
    })
  }, [requestedVehicleSlug, vehiclesState.data])

  useEffect(() => {
    if (!operationsState.locations.length) {
      return
    }

    setForm((current) => {
      const hasPickupLocation = operationsState.locations.some(
        (location) => location.slug === current.pickupLocationSlug,
      )
      const hasDropoffLocation = operationsState.locations.some(
        (location) => location.slug === current.dropoffLocationSlug,
      )

      return {
        ...current,
        pickupLocationSlug: current.pickupLocationSlug && hasPickupLocation
          ? current.pickupLocationSlug
          : "",
        dropoffLocationSlug: current.dropoffLocationSlug && hasDropoffLocation
          ? current.dropoffLocationSlug
          : "",
      }
    })
  }, [operationsState.locations])

  const hasCompleteDateRange = Boolean(
    form.pickupDate && form.dropoffDate && form.dropoffDate > form.pickupDate,
  )

  useEffect(() => {
    if (!hasCompleteDateRange || vehiclesState.status !== "success") {
      setFleetAvailabilityState({
        status: "idle",
        pickupDate: "",
        dropoffDate: "",
        result: null,
      })
      return
    }

    const controller = new AbortController()
    const pickupDate = form.pickupDate
    const dropoffDate = form.dropoffDate

    setFleetAvailabilityState((current) => ({
      status:
        current.result &&
        current.pickupDate === pickupDate &&
        current.dropoffDate === dropoffDate
          ? "success"
          : "loading",
      pickupDate,
      dropoffDate,
      result:
        current.pickupDate === pickupDate && current.dropoffDate === dropoffDate
          ? current.result
          : null,
    }))

    void checkFleetAvailability(
      {
        pickupDate,
        dropoffDate,
        locale,
      },
      controller.signal,
    )
      .then((result) => {
        setFleetAvailabilityState({
          status: "success",
          pickupDate,
          dropoffDate,
          result,
        })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        console.error(error)
        setFleetAvailabilityState((current) => ({
          ...current,
          status: "error",
        }))
      })

    return () => controller.abort()
  }, [form.dropoffDate, form.pickupDate, hasCompleteDateRange, locale, vehiclesState.status])

  const serverAvailableVehicleSlugs = useMemo(() => {
    if (
      fleetAvailabilityState.status !== "success" ||
      fleetAvailabilityState.pickupDate !== form.pickupDate ||
      fleetAvailabilityState.dropoffDate !== form.dropoffDate ||
      !fleetAvailabilityState.result
    ) {
      return null
    }

    return new Set(
      fleetAvailabilityState.result.vehicles
        .filter((vehicle) => vehicle.available)
        .map((vehicle) => vehicle.vehicleSlug),
    )
  }, [fleetAvailabilityState, form.dropoffDate, form.pickupDate])

  const availableVehiclesForDates = useMemo(() => {
    if (!hasCompleteDateRange) {
      return vehiclesState.data
    }

    if (serverAvailableVehicleSlugs) {
      return vehiclesState.data.filter((vehicle) => serverAvailableVehicleSlugs.has(vehicle.slug))
    }

    return vehiclesState.data.filter(
      (vehicle) => !isVehicleUnavailableForRange(vehicle, form.pickupDate, form.dropoffDate),
    )
  }, [
    form.dropoffDate,
    form.pickupDate,
    hasCompleteDateRange,
    serverAvailableVehicleSlugs,
    vehiclesState.data,
  ])

  useEffect(() => {
    if (vehiclesState.status !== "success" || !availableVehiclesForDates.length) {
      return
    }

    setForm((current) => {
      if (availableVehiclesForDates.some((vehicle) => vehicle.slug === current.vehicleSlug)) {
        return current
      }

      return {
        ...current,
        vehicleSlug: availableVehiclesForDates[0].slug,
      }
    })
  }, [availableVehiclesForDates, vehiclesState.status])

  useEffect(() => {
    if (
      activeCategory === "all" ||
      availableVehiclesForDates.some((vehicle) => vehicle.carType === activeCategory)
    ) {
      return
    }

    setActiveCategory("all")
  }, [activeCategory, availableVehiclesForDates])

  const selectedVehicle = vehiclesState.data.find((vehicle) => vehicle.slug === form.vehicleSlug) || null
  const vehicleImage = getRearVehicleImage(selectedVehicle)
  const vehicleOptions: BookingVehicleOption[] =
    vehiclesState.data.length > 0
      ? availableVehiclesForDates.map((vehicle) => ({
            value: vehicle.slug,
            label: vehicle.name,
            imageSrc: getRearVehicleImage(vehicle).src,
            imageAlt: getRearVehicleImage(vehicle).alt || vehicle.name,
            detail: vehicle.carType,
            priceLabel: formatUsd(vehicle.dailyPriceUsd),
          }))
      : [
          {
            value: "",
            label: copy.loadingVehicles,
            imageSrc: "/hero.png",
            imageAlt: copy.loadingVehicles,
            detail: "",
            priceLabel: "",
          },
        ]
  const categoryOptions = useMemo(
    () => buildCategoryOptions(availableVehiclesForDates, copy),
    [availableVehiclesForDates, copy],
  )
  const visibleVehicleCards =
    activeCategory === "all"
      ? availableVehiclesForDates
      : availableVehiclesForDates.filter((vehicle) => vehicle.carType === activeCategory)

  const pickupDateLabel = form.pickupDate
    ? formatBookingDateLabel(form.pickupDate, locale)
    : copy.fields.pickupDate
  const dropoffDateLabel = form.dropoffDate
    ? formatBookingDateLabel(form.dropoffDate, locale)
    : copy.fields.dropoffDate
  const pickupDateTitle = form.pickupDate
    ? formatBookingDateTitle(form.pickupDate, locale)
    : copy.fields.pickupDate
  const dropoffMinValue = getNextDateValue(form.pickupDate || todayValue)
  const rentalDays = getRentalDays(form.pickupDate, form.dropoffDate)
  const pickupLocation = operationsState.locations.find(
    (location) => location.slug === form.pickupLocationSlug,
  )
  const dropoffLocation = operationsState.locations.find(
    (location) => location.slug === form.dropoffLocationSlug,
  )
  const locationOptions: BookingLocationOption[] = [
    {
      value: "",
      label: copy.fields.pickupLocation,
      description: "",
      meta: "",
    },
    ...operationsState.locations.map((location) => ({
      value: location.slug,
      label: location.name,
      description: [location.city, location.address].filter(Boolean).join(" · "),
      meta: location.deliveryFeeUsd > 0 ? formatUsd(location.deliveryFeeUsd) : copy.summary.included,
    })),
  ]
  const deliveryFeeEstimate =
    (pickupLocation?.deliveryFeeUsd || 0) +
    (dropoffLocation && dropoffLocation.slug !== pickupLocation?.slug
      ? dropoffLocation.deliveryFeeUsd
      : 0)
  const selectedAddons = operationsState.addons.filter((addon) =>
    form.addonCodes.includes(addon.code),
  )
  const bookingQuote = selectedVehicle ? calculateBookingQuoteFromRates(selectedVehicle.rates, rentalDays) : null
  const activeDailyRateUsd = bookingQuote?.dailyRateUsd ?? selectedVehicle?.dailyPriceUsd ?? 0
  const addonsTotalEstimate = selectedAddons.reduce(
    (total, addon) => total + addon.amountUsd * getAddonQuantity(addon, rentalDays),
    0,
  )
  const baseRentalEstimate = selectedVehicle ? activeDailyRateUsd * rentalDays : 0
  const estimatedSubtotalBeforePromo = baseRentalEstimate + deliveryFeeEstimate + addonsTotalEstimate
  const activePromoResult =
    promoState.status === "success" &&
    promoState.result?.valid &&
    promoState.subtotalUsd === estimatedSubtotalBeforePromo &&
    promoState.promoCode === form.promoCode.trim().toUpperCase()
      ? promoState.result
      : null
  const promoDiscountEstimate = activePromoResult?.discountUsd || 0
  const estimatedTotal = Math.max(0, estimatedSubtotalBeforePromo - promoDiscountEstimate)
  const hasOperationsError = operationsState.status === "error"
  const isSubmitting = bookingState.status === "checking" || bookingState.status === "submitting"
  const rentalDaysLabel = `${rentalDays} ${rentalDays === 1 ? copy.summary.day : copy.summary.days}`
  const activePriceLabel = selectedVehicle ? formatUsd(activeDailyRateUsd) : formatUsd(0)
  const selectedVehicleUnavailableWindowLabels = selectedVehicle
    ? (selectedVehicle.unavailableWindows || [])
        .slice(0, 3)
        .map((window) => formatUnavailableWindowLabel(window, locale))
        .filter(Boolean)
    : []
  const selectedVehicleUnavailableForSelectedDates = Boolean(
    hasCompleteDateRange &&
      selectedVehicle &&
      !availableVehiclesForDates.some((vehicle) => vehicle.slug === selectedVehicle.slug),
  )
  const hasNoAvailableVehiclesForDates = Boolean(
    hasCompleteDateRange &&
      vehiclesState.status === "success" &&
      fleetAvailabilityState.status !== "loading" &&
      availableVehiclesForDates.length === 0,
  )
  const progressLabel =
    bookingState.status === "success"
      ? copy.progressSuccess
      : isSubmitting
        ? copy.progressChecking
        : copy.progressIdle
  const completedProgressSteps = [
    Boolean(form.vehicleSlug),
    Boolean(form.pickupLocationSlug && form.dropoffLocationSlug),
    Boolean(form.pickupDate),
    Boolean(form.dropoffDate && form.dropoffDate > form.pickupDate),
    Boolean(form.fullName.trim()),
  ].filter(Boolean).length
  const progressPercent =
    bookingState.status === "success"
      ? 100
      : Math.round((completedProgressSteps / 5) * 100)
  const progressValue = `${progressPercent}%`
  const submitLabel =
    bookingState.status === "checking"
      ? copy.submitChecking
      : bookingState.status === "submitting"
        ? copy.submitLoading
        : copy.submitIdle

  const priceLines = [
    {
      label: `${copy.summary.base} · ${rentalDaysLabel}`,
      value: selectedVehicle ? formatUsd(baseRentalEstimate) : formatUsd(0),
    },
    {
      label: copy.summary.delivery,
      value: formatUsd(deliveryFeeEstimate),
      muted: deliveryFeeEstimate === 0,
    },
    {
      label: copy.summary.addons,
      value: formatUsd(addonsTotalEstimate),
      muted: addonsTotalEstimate === 0,
    },
    ...(promoDiscountEstimate > 0
      ? [
          {
            label: copy.summary.promo,
            value: `-${formatUsd(promoDiscountEstimate)}`,
          },
        ]
      : []),
  ]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (
      !form.vehicleSlug ||
      !form.pickupLocationSlug ||
      !form.dropoffLocationSlug ||
      !form.fullName.trim()
    ) {
      setBookingState({
        status: "error",
        message: copy.validation.submitError,
      })
      return
    }

    if (!form.pickupDate || !form.dropoffDate || form.dropoffDate <= form.pickupDate) {
      setBookingState({
        status: "error",
        message: copy.validation.datesInvalid,
      })
      return
    }

    if (selectedVehicleUnavailableForSelectedDates || hasNoAvailableVehiclesForDates) {
      setBookingState({
        status: "error",
        message: copy.noAvailableVehiclesForDates,
      })
      return
    }

    setBookingState({
      status: "checking",
      message: "",
    })

    try {
      const availability = await checkVehicleAvailability({
        vehicleSlug: form.vehicleSlug,
        pickupDate: form.pickupDate,
        dropoffDate: form.dropoffDate,
        locale,
      })

      if (!availability.available) {
        const operationalReason = availability.operationalConflicts[0]?.title
        setBookingState({
          status: "error",
          message: operationalReason
            ? `${copy.validation.availabilityUnavailable} ${operationalReason}`
            : copy.validation.availabilityUnavailable,
        })
        return
      }

      setBookingState({
        status: "submitting",
        message: "",
      })

      const addonSelections = operationsState.addons
        .filter((addon) => form.addonCodes.includes(addon.code))
        .map((addon) => ({
          addonCode: addon.code,
          quantity: getAddonQuantity(addon, rentalDays),
        }))

      const result = await createBooking({
        fullName: form.fullName,
        vehicleSlug: form.vehicleSlug,
        pickupDate: form.pickupDate,
        dropoffDate: form.dropoffDate,
        pickupLocationSlug: form.pickupLocationSlug,
        dropoffLocationSlug: form.dropoffLocationSlug,
        addonSelections,
        promoCode: form.promoCode,
        serviceSlug: searchParams.get("service") || "",
        locale,
      })

      setBookingState({
        status: "success",
        message: result.message,
      })
    } catch (error) {
      setBookingState({
        status: "error",
        message: error instanceof Error ? error.message : copy.validation.submitError,
      })
    }
  }

  function handlePickupDateChange(nextPickupDate: string) {
    setForm((current) => {
      const nextDropoffMinValue = getNextDateValue(nextPickupDate || todayValue)

      return {
        ...current,
        pickupDate: nextPickupDate,
        dropoffDate:
          current.dropoffDate && current.dropoffDate >= nextDropoffMinValue
            ? current.dropoffDate
            : nextDropoffMinValue,
      }
    })
  }

  function handleAddonToggle(addonCode: string) {
    setForm((current) => ({
      ...current,
      addonCodes: current.addonCodes.includes(addonCode)
        ? current.addonCodes.filter((code) => code !== addonCode)
        : [...current.addonCodes, addonCode],
    }))
  }

  function handleCategoryChange(nextCategory: string) {
    setActiveCategory(nextCategory)

    if (nextCategory === "all") {
      return
    }

    const firstVehicle = availableVehiclesForDates.find((vehicle) => vehicle.carType === nextCategory)

    if (firstVehicle) {
      handleVehicleChange(firstVehicle.slug)
    }
  }

  function handleVehicleChange(vehicleSlug: string) {
    if (
      hasCompleteDateRange &&
      availableVehiclesForDates.length > 0 &&
      !availableVehiclesForDates.some((vehicle) => vehicle.slug === vehicleSlug)
    ) {
      return
    }

    setForm((current) => ({
      ...current,
      vehicleSlug,
    }))
  }

  function handleSuggestedVehicle(direction: 1 | -1) {
    const suggestionPool = visibleVehicleCards.length ? visibleVehicleCards : availableVehiclesForDates

    if (!suggestionPool.length) {
      return
    }

    const currentIndex = Math.max(
      0,
      suggestionPool.findIndex((vehicle) => vehicle.slug === form.vehicleSlug),
    )
    const nextIndex = (currentIndex + direction + suggestionPool.length) % suggestionPool.length
    const nextVehicle = suggestionPool[nextIndex]

    if (!nextVehicle || nextVehicle.slug === form.vehicleSlug) {
      return
    }

    setVehicleSwapKey((current) => current + 1)
    handleVehicleChange(nextVehicle.slug)
  }

  function handleDropoffDateChange(dropoffDate: string) {
    setForm((current) => ({
      ...current,
      dropoffDate,
    }))
  }

  function handlePickupLocationChange(pickupLocationSlug: string) {
    setForm((current) => ({
      ...current,
      pickupLocationSlug,
    }))
  }

  function handleDropoffLocationChange(dropoffLocationSlug: string) {
    setForm((current) => ({
      ...current,
      dropoffLocationSlug,
    }))
  }

  function handleFullNameChange(fullName: string) {
    setForm((current) => ({
      ...current,
      fullName,
    }))
  }

  function handlePromoCodeChange(promoCode: string) {
    setForm((current) => ({
      ...current,
      promoCode: promoCode.toUpperCase(),
    }))
  }

  async function handleApplyPromo() {
    const promoCode = form.promoCode.trim().toUpperCase()

    if (!promoCode) {
      setPromoState({
        status: "error",
        message: copy.promoRequired,
        result: null,
        subtotalUsd: 0,
        promoCode: "",
      })
      return
    }

    setPromoState({
      status: "checking",
      message: "",
      result: null,
      subtotalUsd: estimatedSubtotalBeforePromo,
      promoCode,
    })

    try {
      const result = await validatePromoCode({
        promoCode,
        vehicleSlug: form.vehicleSlug,
        serviceSlug: searchParams.get("service") || "",
        rentalDays,
        subtotalUsd: estimatedSubtotalBeforePromo,
        locale,
      })

      setPromoState({
        status: result.valid ? "success" : "error",
        message: result.message,
        result,
        subtotalUsd: estimatedSubtotalBeforePromo,
        promoCode,
      })
    } catch (error) {
      setPromoState({
        status: "error",
        message: error instanceof Error ? error.message : copy.validation.submitError,
        result: null,
        subtotalUsd: estimatedSubtotalBeforePromo,
        promoCode,
      })
    }
  }

  function handleRemovePromo() {
    setForm((current) => ({
      ...current,
      promoCode: "",
    }))
    setPromoState({
      status: "idle",
      message: "",
      result: null,
      subtotalUsd: 0,
      promoCode: "",
    })
  }

  return {
    activeCategory,
    activePriceLabel,
    activePromoResult,
    availableVehiclesForDates,
    bookingState,
    categoryOptions,
    copy,
    dropoffDateLabel,
    dropoffLocation,
    dropoffMinValue,
    estimatedTotal,
    form,
    fleetAvailabilityState,
    handleAddonToggle,
    handleApplyPromo,
    handleCategoryChange,
    handleDropoffDateChange,
    handleDropoffLocationChange,
    handleFullNameChange,
    handlePickupDateChange,
    handlePickupLocationChange,
    handlePromoCodeChange,
    handleRemovePromo,
    handleSuggestedVehicle,
    handleSubmit,
    handleVehicleChange,
    hasOperationsError,
    hasCompleteDateRange,
    hasNoAvailableVehiclesForDates,
    isAuthenticated,
    isSubmitting,
    locale,
    locationOptions,
    logout,
    operationsState,
    pickupDateLabel,
    pickupDateTitle,
    pickupLocation,
    priceLines,
    progressLabel,
    progressPercent,
    progressValue,
    promoDiscountEstimate,
    promoState,
    rentalDays,
    rentalDaysLabel,
    selectedAddons,
    selectedVehicleUnavailableForSelectedDates,
    selectedVehicleUnavailableWindowLabels,
    selectedVehicle,
    submitLabel,
    todayValue,
    user,
    vehicleImage,
    vehicleOptions,
    vehicleSwapKey,
    vehiclesState,
    visibleVehicleCards,
  }
}
