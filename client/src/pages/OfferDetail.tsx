import { startTransition, useEffect, useState } from "react"
import { Check, ChevronLeft } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { fetchOffer } from "../api/offers"
import Footer from "../components/Footer"
import Header from "../components/Header"
import NewsSectionHeading from "../components/news/NewsSectionHeading"
import OfferCard from "../components/platform/OfferCard"
import { PillLinkButton } from "../components/ui/UiLib"
import { useI18n } from "../i18n"
import type { Offer } from "../types/offer"
import {
  formatOfferDiscount,
  formatOfferPeriod,
  getOfferBookingPath,
  getOfferScopeLabel,
  getPrettySlug,
  offerPageCopy,
} from "../utils/platform-content"
import { readSessionCache, writeSessionCache } from "../utils/session-cache"

type RequestState = {
  status: "loading" | "success" | "error" | "not-found"
  offer: Offer | null
}

function getOfferCacheKey(locale: string, slug: string) {
  return `luxerra:offer:${locale}:${slug}`
}

function OfferBackLink() {
  const { locale } = useI18n()
  const copy = offerPageCopy[locale]

  return (
    <Link
      to="/offers"
      className="inline-flex w-fit items-center gap-2 text-[14px] font-normal leading-[1.5] tracking-[-0.01em] text-grey-100 transition-colors duration-300 hover:text-white"
    >
      <ChevronLeft size={14} strokeWidth={1.5} />
      {copy.backLabel}
    </Link>
  )
}

function OfferDetailMessage({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <section className="mx-auto flex min-h-[60vh] w-full max-w-[1200px] flex-col justify-center px-5 pt-12 md:px-10">
      <div className="max-w-[560px]">
        <OfferBackLink />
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

function OfferHero({ offer }: { offer: Offer }) {
  const { locale } = useI18n()
  const copy = offerPageCopy[locale]

  return (
    <section className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 pt-10 md:px-10 md:pt-12 xl:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] xl:items-end xl:gap-[60px]">
      <div className="flex max-w-[700px] flex-col gap-10 xl:pb-5">
        <div className="flex flex-col gap-5">
          <OfferBackLink />

          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-white px-4 py-2 text-[13px] font-medium leading-none text-ink">
              {offer.badge}
            </span>
            <span className="rounded-full bg-dark px-4 py-2 text-[13px] font-medium leading-none text-white">
              {offer.isEligible ? copy.activeLabel : copy.inactiveLabel}
            </span>
          </div>

          <div className="flex flex-col gap-5">
            <p className="text-[58px] font-medium leading-none tracking-[-0.06em] text-white md:text-[96px]">
              {formatOfferDiscount(locale, offer.discountType, offer.discountValue)}
            </p>
            <h1 className="text-left text-[46px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[72px]">
              {offer.title}
            </h1>
            <p className="max-w-[620px] text-[16px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-100 md:text-[18px] md:tracking-[-0.02em]">
              {offer.excerpt}
            </p>
            <p className="max-w-[620px] text-[14px] font-normal leading-[1.55] tracking-[-0.01em] text-grey-100">
              {offer.eligibilityReason}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <PillLinkButton
            to={getOfferBookingPath(offer.promoCode)}
            label={copy.bookingLabel}
            className="w-fit px-5 py-[15px]"
          />
          <div className="rounded-full border border-white/10 px-4 py-2 text-[13px] font-medium leading-none text-grey-50">
            {copy.promoLabel}: <span className="text-white">{offer.promoCode}</span>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[30px] bg-dark">
        <img
          src={offer.image}
          alt={offer.imageAlt}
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

function OfferBody({ offer }: { offer: Offer }) {
  const { locale } = useI18n()
  const copy = offerPageCopy[locale]
  const appliedSlugs = [...offer.serviceSlugs, ...offer.vehicleSlugs]

  return (
    <section className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-24 md:px-10 md:py-[110px] xl:grid-cols-[minmax(0,0.76fr)_minmax(0,1fr)] xl:gap-[80px]">
      <div className="flex flex-col gap-8">
        <div>
          <h2 className="text-[38px] font-medium leading-[1] tracking-[-0.05em] text-white md:text-[52px]">
            {copy.termsTitle}
          </h2>
          <div className="mt-8 flex flex-col border-t border-white/10">
            {offer.terms.map((term) => (
              <div key={term} className="flex items-start gap-4 border-b border-white/10 py-5">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-ink">
                  <Check size={15} strokeWidth={2} />
                </span>
                <p className="text-[16px] leading-[1.55] tracking-[-0.01em] text-grey-50 md:text-[18px]">
                  {term}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-[15px] sm:grid-cols-2">
          <div className="rounded-[30px] bg-dark p-6">
            <p className="text-[13px] font-normal leading-none text-grey-100">
              {copy.periodLabel}
            </p>
            <p className="mt-3 text-[16px] font-medium leading-[1.45] tracking-[-0.02em] text-white">
              {formatOfferPeriod(locale, offer, copy.noEndDate)}
            </p>
          </div>
          <div className="rounded-[30px] bg-dark p-6">
            <p className="text-[13px] font-normal leading-none text-grey-100">
              {copy.appliesToTitle}
            </p>
            <p className="mt-3 text-[16px] font-medium leading-[1.45] tracking-[-0.02em] text-white">
              {getOfferScopeLabel(locale, offer.applyScope)}
            </p>
          </div>
        </div>

        {appliedSlugs.length ? (
          <div className="flex flex-wrap gap-2">
            {appliedSlugs.map((slug) => (
              <span
                key={slug}
                className="rounded-full border border-white/10 px-4 py-2 text-[13px] font-medium leading-none text-grey-50"
              >
                {getPrettySlug(slug)}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-7">
        <h2 className="text-[38px] font-medium leading-[1] tracking-[-0.05em] text-white md:text-[52px]">
          {copy.detailsTitle}
        </h2>
        <div className="flex max-w-[720px] flex-col gap-5">
          {offer.description.map((paragraph) => (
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

function RelatedOffers({ offer }: { offer: Offer }) {
  const { locale } = useI18n()
  const copy = offerPageCopy[locale]

  if (!offer.relatedOffers.length) {
    return null
  }

  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-[60px] px-5 pb-24 md:gap-[80px] md:px-10 md:pb-[120px]">
      <NewsSectionHeading
        title={copy.relatedTitle}
        mobileTitle={copy.relatedMobileTitle}
        actionLabel={copy.exploreLabel}
        actionTo="/offers"
      />

      <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
        {offer.relatedOffers.map((relatedOffer) => (
          <OfferCard key={relatedOffer.slug} offer={relatedOffer} locale={locale} />
        ))}
      </div>
    </section>
  )
}

export default function OfferDetail() {
  const { slug = "" } = useParams()
  const { locale } = useI18n()
  const copy = offerPageCopy[locale]
  const cachedOffer = readSessionCache<Offer>(getOfferCacheKey(locale, slug))
  const [state, setState] = useState<RequestState>({
    status: cachedOffer ? "success" : "loading",
    offer: cachedOffer,
  })

  useEffect(() => {
    const controller = new AbortController()
    const cacheKey = getOfferCacheKey(locale, slug)
    const cachedValue = readSessionCache<Offer>(cacheKey)

    if (!cachedValue) {
      setState({
        status: "loading",
        offer: null,
      })
    }

    fetchOffer(slug, locale, controller.signal)
      .then((offer) => {
        writeSessionCache(cacheKey, offer)

        startTransition(() => {
          setState({
            status: "success",
            offer,
          })
        })
      })
      .catch((error) => {
        if (controller.signal.aborted || cachedValue) {
          return
        }

        const nextStatus = error instanceof Error && error.message === "Offer not found" ? "not-found" : "error"

        startTransition(() => {
          setState({
            status: nextStatus,
            offer: null,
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
        {state.status === "loading" ? <OfferDetailMessage title={copy.detailLoading} /> : null}

        {state.status === "success" && state.offer ? (
          <>
            <OfferHero offer={state.offer} />
            <OfferBody offer={state.offer} />
            <RelatedOffers offer={state.offer} />
          </>
        ) : null}

        {state.status === "error" ? <OfferDetailMessage title={copy.detailError} /> : null}

        {state.status === "not-found" ? (
          <OfferDetailMessage title={copy.notFoundTitle} description={copy.notFoundDescription} />
        ) : null}
      </main>

      <Footer />
    </div>
  )
}
