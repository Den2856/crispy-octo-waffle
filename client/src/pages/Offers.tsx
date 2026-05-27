import { startTransition, useEffect, useState } from "react"
import { fetchOffers } from "../api/offers"
import Footer from "../components/Footer"
import Header from "../components/Header"
import NewsSectionHeading from "../components/news/NewsSectionHeading"
import OfferCard from "../components/platform/OfferCard"
import { useI18n } from "../i18n"
import type { OfferPreview } from "../types/offer"
import { offerPageCopy } from "../utils/platform-content"
import { readSessionCache, writeSessionCache } from "../utils/session-cache"

type RequestState = {
  status: "loading" | "success" | "error"
  data: OfferPreview[]
}

function getOffersCacheKey(locale: string) {
  return `luxerra:offers:${locale}`
}

function OfferSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="overflow-hidden rounded-[30px] bg-dark">
          <div className="h-[300px] animate-pulse bg-white/5 md:h-[360px]" />
          <div className="flex flex-col gap-4 p-6">
            <div className="h-8 w-3/4 animate-pulse rounded-full bg-white/5" />
            <div className="h-4 w-full animate-pulse rounded-full bg-white/5" />
            <div className="h-4 w-5/6 animate-pulse rounded-full bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Offers() {
  const { locale } = useI18n()
  const copy = offerPageCopy[locale]
  const cachedOffers = readSessionCache<OfferPreview[]>(getOffersCacheKey(locale))
  const [state, setState] = useState<RequestState>({
    status: cachedOffers?.length ? "success" : "loading",
    data: cachedOffers || [],
  })

  useEffect(() => {
    const controller = new AbortController()
    const cacheKey = getOffersCacheKey(locale)
    const cachedValue = readSessionCache<OfferPreview[]>(cacheKey)

    if (!cachedValue?.length) {
      setState({
        status: "loading",
        data: [],
      })
    }

    fetchOffers(locale, controller.signal)
      .then((offers) => {
        writeSessionCache(cacheKey, offers)

        startTransition(() => {
          setState({
            status: "success",
            data: offers,
          })
        })
      })
      .catch(() => {
        if (controller.signal.aborted || cachedValue?.length) {
          return
        }

        startTransition(() => {
          setState({
            status: "error",
            data: [],
          })
        })
      })

    return () => controller.abort()
  }, [locale])

  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-x-0 top-0 z-40">
        <Header />
      </div>

      <main className="relative z-10 pb-24 pt-[118px] md:pb-[120px] md:pt-[145px]">
        <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-[60px] px-5 pt-10 md:gap-[80px] md:px-10 md:pt-16">
          <div className="grid gap-10 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(320px,0.45fr)] min-[1100px]:items-end">
            <NewsSectionHeading
              title={copy.listTitle}
              mobileTitle={copy.listMobileTitle}
              description={copy.listDescription}
            />
          </div>

          {state.status === "error" && !state.data.length ? (
            <p className="text-[18px] leading-[1.6] tracking-[-0.02em] text-grey-100">
              {copy.loadError}
            </p>
          ) : null}

          {state.status === "loading" && !state.data.length ? <OfferSkeletonGrid /> : null}

          {state.data.length ? (
            <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
              {state.data.map((offer) => (
                <OfferCard key={offer.slug} offer={offer} locale={locale} />
              ))}
            </div>
          ) : null}
        </section>
      </main>

      <Footer />
    </div>
  )
}
