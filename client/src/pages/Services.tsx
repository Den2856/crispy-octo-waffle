import { startTransition, useEffect, useState } from "react"
import { fetchPlatformServices } from "../api/services"
import Footer from "../components/Footer"
import Header from "../components/Header"
import NewsSectionHeading from "../components/news/NewsSectionHeading"
import ServiceCard from "../components/platform/ServiceCard"
import { useI18n } from "../i18n"
import type { PlatformServicePreview } from "../types/platform-service"
import { readSessionCache, writeSessionCache } from "../utils/session-cache"
import { servicePageCopy } from "../utils/platform-content"

type RequestState = {
  status: "loading" | "success" | "error"
  data: PlatformServicePreview[]
}

function getServicesCacheKey(locale: string) {
  return `luxerra:services:${locale}`
}

function ServiceSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div key={item} className="overflow-hidden rounded-[30px] bg-dark">
          <div className="h-[320px] animate-pulse bg-white/5 md:h-[380px]" />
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

export default function Services() {
  const { locale } = useI18n()
  const copy = servicePageCopy[locale]
  const cachedServices = readSessionCache<PlatformServicePreview[]>(getServicesCacheKey(locale))
  const [state, setState] = useState<RequestState>({
    status: cachedServices?.length ? "success" : "loading",
    data: cachedServices || [],
  })

  useEffect(() => {
    const controller = new AbortController()
    const cacheKey = getServicesCacheKey(locale)
    const cachedValue = readSessionCache<PlatformServicePreview[]>(cacheKey)

    if (!cachedValue?.length) {
      setState({
        status: "loading",
        data: [],
      })
    }

    fetchPlatformServices(locale, controller.signal)
      .then((services) => {
        writeSessionCache(cacheKey, services)

        startTransition(() => {
          setState({
            status: "success",
            data: services,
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

          {state.status === "loading" && !state.data.length ? <ServiceSkeletonGrid /> : null}

          {state.data.length ? (
            <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
              {state.data.map((service) => (
                <ServiceCard key={service.slug} service={service} locale={locale} />
              ))}
            </div>
          ) : null}
        </section>
      </main>

      <Footer />
    </div>
  )
}
