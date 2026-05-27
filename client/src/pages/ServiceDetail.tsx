import { startTransition, useEffect, useState } from "react"
import { Check, ChevronLeft, Clock3 } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { fetchPlatformService } from "../api/services"
import Footer from "../components/Footer"
import Header from "../components/Header"
import NewsSectionHeading from "../components/news/NewsSectionHeading"
import ServiceCard from "../components/platform/ServiceCard"
import { PillLinkButton } from "../components/ui/UiLib"
import { useI18n } from "../i18n"
import type { PlatformService } from "../types/platform-service"
import {
  formatUsd,
  getPrettySlug,
  getServiceBookingPath,
  getServiceCategoryLabel,
  servicePageCopy,
} from "../utils/platform-content"
import { readSessionCache, writeSessionCache } from "../utils/session-cache"

type RequestState = {
  status: "loading" | "success" | "error" | "not-found"
  service: PlatformService | null
}

function getServiceCacheKey(locale: string, slug: string) {
  return `luxerra:service:${locale}:${slug}`
}

function ServiceBackLink() {
  const { locale } = useI18n()
  const copy = servicePageCopy[locale]

  return (
    <Link
      to="/services"
      className="inline-flex w-fit items-center gap-2 text-[14px] font-normal leading-[1.5] tracking-[-0.01em] text-grey-100 transition-colors duration-300 hover:text-white"
    >
      <ChevronLeft size={14} strokeWidth={1.5} />
      {copy.backLabel}
    </Link>
  )
}

function ServiceDetailMessage({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <section className="mx-auto flex min-h-[60vh] w-full max-w-[1200px] flex-col justify-center px-5 pt-12 md:px-10">
      <div className="max-w-[560px]">
        <ServiceBackLink />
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

function ServiceHero({ service }: { service: PlatformService }) {
  const { locale } = useI18n()
  const copy = servicePageCopy[locale]
  const price = formatUsd(locale, service.priceFromUsd, copy.requestPrice)

  return (
    <section className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 pt-10 md:px-10 md:pt-12 xl:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] xl:items-end xl:gap-[60px]">
      <div className="flex max-w-[680px] flex-col gap-10 xl:pb-5">
        <div className="flex flex-col gap-5">
          <ServiceBackLink />

          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-dark px-4 py-2 text-[13px] font-medium leading-none text-white">
              {getServiceCategoryLabel(locale, service.category)}
            </span>
            {service.isFeatured ? (
              <span className="rounded-full bg-white px-4 py-2 text-[13px] font-medium leading-none text-ink">
                {copy.featuredLabel}
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-5">
            <h1 className="text-left text-[48px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[78px]">
              {service.title}
            </h1>
            <p className="max-w-[620px] text-[16px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-100 md:text-[18px] md:tracking-[-0.02em]">
              {service.excerpt}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <PillLinkButton
            to={getServiceBookingPath(service.slug)}
            label={service.ctaLabel || copy.bookingLabel}
            className="w-fit px-5 py-[15px]"
          />
          <div className="flex items-center gap-5 text-[14px] leading-none text-grey-100">
            <span>
              {copy.pricePrefix} <strong className="font-medium text-white">{price}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={15} strokeWidth={1.8} />
              {service.leadTimeHours} {copy.leadTimeUnit}
            </span>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[30px] bg-dark">
        <img
          src={service.image}
          alt={service.imageAlt}
          className="h-[360px] w-full object-cover md:h-[520px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
          style={{
            background:
              "linear-gradient(to top, rgba(8, 8, 8, 0.82) 0%, rgba(8, 8, 8, 0.34) 46%, rgba(8, 8, 8, 0) 100%)",
          }}
        />
      </div>
    </section>
  )
}

function ServiceBody({ service }: { service: PlatformService }) {
  const { locale } = useI18n()
  const copy = servicePageCopy[locale]

  return (
    <section className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-24 md:px-10 md:py-[110px] xl:grid-cols-[minmax(0,0.76fr)_minmax(0,1fr)] xl:gap-[80px]">
      <div className="flex flex-col gap-8">
        <div>
          <h2 className="text-[38px] font-medium leading-[1] tracking-[-0.05em] text-white md:text-[52px]">
            {copy.includedTitle}
          </h2>
          <div className="mt-8 flex flex-col border-t border-white/10">
            {service.benefits.map((benefit) => (
              <div key={benefit} className="flex items-start gap-4 border-b border-white/10 py-5">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-ink">
                  <Check size={15} strokeWidth={2} />
                </span>
                <p className="text-[16px] leading-[1.55] tracking-[-0.01em] text-grey-50 md:text-[18px]">
                  {benefit}
                </p>
              </div>
            ))}
          </div>
        </div>

        {service.relatedVehicleSlugs.length ? (
          <div>
            <h3 className="text-[18px] font-medium leading-[1.2] tracking-[-0.03em] text-white">
              {copy.relatedVehiclesTitle}
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {service.relatedVehicleSlugs.map((slug) => (
                <Link
                  key={slug}
                  to={`/cars/${slug}`}
                  className="rounded-full border border-white/10 px-4 py-2 text-[13px] font-medium leading-none text-grey-50 transition-colors duration-300 hover:border-white/30 hover:text-white"
                >
                  {getPrettySlug(slug)}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-7">
        <h2 className="text-[38px] font-medium leading-[1] tracking-[-0.05em] text-white md:text-[52px]">
          {copy.detailsTitle}
        </h2>
        <div className="flex max-w-[720px] flex-col gap-5">
          {service.description.map((paragraph) => (
            <p
              key={paragraph}
              className="text-[16px] font-normal leading-[1.65] tracking-[-0.01em] text-grey-100 md:text-[18px]"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}

function RelatedServices({ service }: { service: PlatformService }) {
  const { locale } = useI18n()
  const copy = servicePageCopy[locale]

  if (!service.relatedServices.length) {
    return null
  }

  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-[60px] px-5 pb-24 md:gap-[80px] md:px-10 md:pb-[120px]">
      <NewsSectionHeading
        title={copy.relatedTitle}
        mobileTitle={copy.relatedMobileTitle}
        actionLabel={copy.exploreLabel}
        actionTo="/services"
      />

      <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
        {service.relatedServices.map((relatedService) => (
          <ServiceCard key={relatedService.slug} service={relatedService} locale={locale} />
        ))}
      </div>
    </section>
  )
}

export default function ServiceDetail() {
  const { slug = "" } = useParams()
  const { locale } = useI18n()
  const copy = servicePageCopy[locale]
  const cachedService = readSessionCache<PlatformService>(getServiceCacheKey(locale, slug))
  const [state, setState] = useState<RequestState>({
    status: cachedService ? "success" : "loading",
    service: cachedService,
  })

  useEffect(() => {
    const controller = new AbortController()
    const cacheKey = getServiceCacheKey(locale, slug)
    const cachedValue = readSessionCache<PlatformService>(cacheKey)

    if (!cachedValue) {
      setState({
        status: "loading",
        service: null,
      })
    }

    fetchPlatformService(slug, locale, controller.signal)
      .then((service) => {
        writeSessionCache(cacheKey, service)

        startTransition(() => {
          setState({
            status: "success",
            service,
          })
        })
      })
      .catch((error) => {
        if (controller.signal.aborted || cachedValue) {
          return
        }

        const nextStatus = error instanceof Error && error.message === "Service not found" ? "not-found" : "error"

        startTransition(() => {
          setState({
            status: nextStatus,
            service: null,
          })
        })
      })

    return () => controller.abort()
  }, [locale, slug])

  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-x-0 top-0 z-40">
        <Header />
      </div>

      <main className="relative z-10 pb-0 pt-[118px] md:pt-[145px]">
        {state.status === "loading" ? <ServiceDetailMessage title={copy.detailLoading} /> : null}

        {state.status === "success" && state.service ? (
          <>
            <ServiceHero service={state.service} />
            <ServiceBody service={state.service} />
            <RelatedServices service={state.service} />
          </>
        ) : null}

        {state.status === "error" ? <ServiceDetailMessage title={copy.detailError} /> : null}

        {state.status === "not-found" ? (
          <ServiceDetailMessage title={copy.notFoundTitle} description={copy.notFoundDescription} />
        ) : null}
      </main>

      <Footer />
    </div>
  )
}
