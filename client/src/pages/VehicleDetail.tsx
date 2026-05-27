import { startTransition, useEffect, useRef, useState } from "react"
import { ChevronLeft } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { fetchVehicle } from "../api/vehicles"
import Header from "../components/Header"
import { useVehicleSelection } from "../context/VehicleSelection"
import VehicleGalleryCarousel from "../components/ui/VehicleGalleryCarousel"
import { PillLinkButton } from "../components/ui/UiLib"
import { useI18n } from "../i18n"
import type { VehicleDetail as VehicleDetailType, VehicleRate } from "../types/vehicle"
import { formatCurrencyAmount } from "../utils/currency"
import { readSessionCache, writeSessionCache } from "../utils/session-cache"
import RentalTermsSection from "../components/layout/RentalTermsSection"
import HowToRentSection from "../components/layout/HowToRentSection"
import FaqSection from "../components/layout/FaqSection"
import HomeCtaSection from "../components/layout/HomeCtaSection"
import Footer from "../components/Footer"
import VehicleCardItem from "../components/ui/VehicleCardItem"
import NewsSectionHeading from "../components/news/NewsSectionHeading"

type RequestState = {
  status: "loading" | "success" | "error" | "not-found"
  vehicle: VehicleDetailType | null
}

function getVehicleCacheKey(locale: string, slug: string) {
  return `luxerra:vehicle:v4:${locale}:${slug}`
}

function VehicleBackLink() {
  const { t } = useI18n()

  return (
    <Link
      to="/cars"
      className="inline-flex w-fit items-center gap-2 text-[14px] font-normal leading-[1.5] tracking-[-0.01em] text-grey-100 transition-colors duration-300 hover:text-white"
    >
      <ChevronLeft size={14} strokeWidth={1.5} />
      {t("vehicles.backToCatalog")}
    </Link>
  )
}

function VehicleDetailHeroSection({ vehicle }: { vehicle: VehicleDetailType }) {
  const { locale, t } = useI18n()
  const bookingPath = `/booking?vehicle=${encodeURIComponent(vehicle.slug)}`
  const unavailableWindowLabels = (vehicle.unavailableWindows || [])
    .slice(0, 3)
    .map((window) => {
      const start = new Date(window.startDate)
      const end = new Date(window.endDate)

      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return ""
      }

      const formatter = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })

      return `${formatter.format(start)} - ${formatter.format(end)}`
    })
    .filter(Boolean)

  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 pt-10 md:px-10 md:pt-12 xl:flex-row xl:items-start xl:justify-between xl:gap-[30px]">
      <div className="flex w-full flex-col gap-10 xl:flex-[0_0_38.2%] xl:pt-[54px]">
        <div className="flex flex-col gap-5">
          <VehicleBackLink />

          <div className="flex flex-col gap-5">
            <h1 className=" whitespace-pre-line text-left text-[46px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[72px]">
              {vehicle.detailTitle}
            </h1>

            <p className="max-w-[620px] text-[16px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-100 md:text-[18px] md:tracking-[-0.02em]">
              {vehicle.description}
            </p>

            {unavailableWindowLabels.length ? (
              <div className="flex max-w-[620px] flex-wrap gap-2">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[12px] font-semibold uppercase leading-none text-grey-50">
                  {t("booking.unavailableDatesLabel")}
                </span>
                {unavailableWindowLabels.map((label) => (
                  <span
                    key={label}
                    className="rounded-full bg-primary/15 px-3 py-2 text-[12px] font-semibold leading-none text-primary"
                  >
                    {label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <PillLinkButton to={bookingPath} label={t("navigation.bookNow")} className="w-fit px-5 py-[15px]" />
      </div>

      <div className="w-full">
        <VehicleGalleryCarousel images={vehicle.gallery} highlights={vehicle.highlights} />
      </div>
    </section>
  )
}

function VehicleRatesSection({ rates }: { rates: VehicleRate[] }) {
  const { locale, t } = useI18n()

  function getRateValue(rate: VehicleRate) {
    const amount = formatCurrencyAmount(rate.amount, { locale })

    if (rate.unit === "hour") {
      return locale === "ru" ? `${amount}/час` : `${amount}/hr`
    }

    if (rate.unit === "day") {
      return locale === "ru" ? `${amount}/день` : `${amount}/day`
    }

    return amount
  }

  return (
    <section className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-24 md:px-10 md:py-[95px] xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)] xl:gap-[60px]">
      <div className="xl:pt-1">
        <h2 className="text-[44px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[54px]">
          {t("vehicles.rentalRates")}
        </h2>
      </div>

      <div className="flex flex-col pt-[5px]">
        {rates.map((rate) => (
          <div
            key={rate.key}
            className="flex items-start justify-between gap-6 border-b border-white/10 py-5 first:pt-0"
          >
            <span className="text-[14px] font-normal leading-[1.5] tracking-[-0.01em] text-grey-100 md:text-[16px]">
              {rate.label}
            </span>
            <span className="shrink-0 text-right text-[14px] font-medium leading-[1.5] tracking-[-0.02em] text-white md:text-[16px]">
              {getRateValue(rate)}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

function VehicleRecommendationsSection({ vehicles }: { vehicles: VehicleDetailType["recommendedVehicles"] }) {
  const { t } = useI18n()

  if (!vehicles.length) {
    return null
  }

  const visibleVehicles = vehicles.slice(0, 2)

  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 py-24 md:gap-[80px] md:px-10 md:py-[95px]">
      <NewsSectionHeading
        title={t("vehicles.recommendedTitle")}
        mobileTitle={t("vehicles.recommendedMobileTitle")}
        actionLabel={t("vehicles.exploreCatalogLabel")}
        actionTo="/cars"
      />

      <div className="grid w-full grid-cols-1 gap-x-[15px] gap-y-10 md:grid-cols-2 md:gap-y-[40px]">
        {visibleVehicles.map((vehicle) => (
          <VehicleCardItem key={vehicle._id} vehicle={vehicle} />
        ))}
      </div>
    </section>
  )
}

function VehicleDetailMessage({ title, description, }: { title: string, description?: string }) {
  return (
    <section className="mx-auto flex min-h-[60vh] w-full max-w-[1200px] flex-col justify-center px-5 pt-12 md:px-10">
      <div className="max-w-[560px]">
        <VehicleBackLink />

        <h1 className="mt-6 text-[46px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[64px]">
          {title}
        </h1>

        {description ? (
          <p className="mt-5 text-[18px] font-normal leading-[1.6] tracking-[-0.02em] text-grey-50">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  )
}

export default function VehicleDetail() {
  const { slug = "" } = useParams()
  const { locale, t } = useI18n()
  const { recordVehicleView } = useVehicleSelection()
  const recordedVehicleViewsRef = useRef<Set<string>>(new Set())
  const cachedVehicle = readSessionCache<VehicleDetailType>(getVehicleCacheKey(locale, slug))
  const [state, setState] = useState<RequestState>({
    status: cachedVehicle ? "success" : "loading",
    vehicle: cachedVehicle,
  })

  useEffect(() => {
    const controller = new AbortController()
    const cacheKey = getVehicleCacheKey(locale, slug)
    const cachedValue = readSessionCache<VehicleDetailType>(cacheKey)

    if (!cachedValue) {
      setState({
        status: "loading",
        vehicle: null,
      })
    }

    fetchVehicle(slug, locale, controller.signal)
      .then((vehicle) => {
        writeSessionCache(cacheKey, vehicle)

        startTransition(() => {
          setState({
            status: "success",
            vehicle,
          })
        })
      })
      .catch((error) => {
        if (controller.signal.aborted || cachedValue) {
          return
        }

        const nextStatus = error instanceof Error && error.message === "Vehicle not found" ? "not-found" : "error"

        startTransition(() => {
          setState({
            status: nextStatus,
            vehicle: null,
          })
        })
      })

    return () => controller.abort()
  }, [locale, slug])

  useEffect(() => {
    if (state.status !== "success" || !state.vehicle) {
      return
    }

    const interactionKey = `${locale}:${state.vehicle.slug}`

    if (recordedVehicleViewsRef.current.has(interactionKey)) {
      return
    }

    recordedVehicleViewsRef.current.add(interactionKey)
    recordVehicleView(state.vehicle.slug)
  }, [locale, recordVehicleView, state.status, state.vehicle])

  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-x-0 top-0 z-40">
        <Header />
      </div>

      <main className="relative z-10 pb-24 pt-[118px] md:pb-[120px] md:pt-[145px]">
        {state.status === "loading" ? <VehicleDetailMessage title={t("vehicles.detailLoading")} /> : null}

        {state.status === "success" && state.vehicle ? (
          <>
            <VehicleDetailHeroSection vehicle={state.vehicle} />
            <VehicleRatesSection rates={state.vehicle.rates} />
            <VehicleRecommendationsSection vehicles={state.vehicle.recommendedVehicles} />
            <RentalTermsSection />
            <HowToRentSection />
            <FaqSection />
            <HomeCtaSection />
            <Footer />
          </>
        ) : null}

        {state.status === "error" ? (
          <VehicleDetailMessage title={t("vehicles.detailError")} />
        ) : null}

        {state.status === "not-found" ? (
          <VehicleDetailMessage
            title={t("vehicles.notFoundTitle")}
            description={t("vehicles.notFoundDescription")}
          />
        ) : null}
      </main>
    </div>
  )
}
