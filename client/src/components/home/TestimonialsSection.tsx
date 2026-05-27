import { startTransition, useEffect, useRef, useState } from "react"
import { fetchTestimonials } from "../../api/testimonials"
import { useI18n } from "../../i18n"
import type { Testimonial } from "../../types/testimonial"
import { readSessionCache, writeSessionCache } from "../../utils/session-cache"
import { Badge } from "../ui/UiLib"

type TestimonialsSectionCopy = {
  badge: string
  title: string
}

type RequestState = {
  status: "loading" | "success" | "error"
  data: Testimonial[]
}

function getTestimonialsCacheKey(locale: string) {
  return `luxerra:testimonials:${locale}`
}

function StarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="#fff">
      <path d="M12 2.75 14.93 8.69 21.5 9.65 16.75 14.28 17.87 20.8 12 17.72 6.13 20.8 7.25 14.28 2.5 9.65 9.07 8.69 12 2.75Z" />
    </svg>
  )
}

function getVisibleCards(width: number) {
  if (width >= 1200) {
    return 3
  }

  if (width >= 810) {
    return 2
  }

  return 1
}

export default function TestimonialsSection() {
  const { locale, t } = useI18n()
  const section = t<TestimonialsSectionCopy>("testimonials")
  const cachedTestimonials = readSessionCache<Testimonial[]>(getTestimonialsCacheKey(locale))
  const carouselRef = useRef<HTMLDivElement | null>(null)
  const [visibleCards, setVisibleCards] = useState(3)
  const [activePage, setActivePage] = useState(0)
  const [state, setState] = useState<RequestState>({
    status: cachedTestimonials?.length ? "success" : "loading",
    data: cachedTestimonials || [],
  })

  const items = state.data
  const maxPage = Math.max(0, items.length - visibleCards)

  useEffect(() => {
    const controller = new AbortController()
    const cacheKey = getTestimonialsCacheKey(locale)
    const cachedValue = readSessionCache<Testimonial[]>(cacheKey)

    if (!cachedValue?.length) {
      setState({
        status: "loading",
        data: [],
      })
    }

    fetchTestimonials(locale, controller.signal)
      .then((testimonials) => {
        writeSessionCache(cacheKey, testimonials)

        startTransition(() => {
          setState({
            status: "success",
            data: testimonials,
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

  useEffect(() => {
    if (typeof window === "undefined") {
      return
    }

    const updateVisibleCards = () => {
      setVisibleCards(getVisibleCards(window.innerWidth))
    }

    updateVisibleCards()
    window.addEventListener("resize", updateVisibleCards)

    return () => window.removeEventListener("resize", updateVisibleCards)
  }, [])

  useEffect(() => {
    setActivePage((current) => Math.min(current, maxPage))
  }, [maxPage])

  useEffect(() => {
    const container = carouselRef.current

    if (!container) {
      return
    }

    const cardWidth = (container.clientWidth - (visibleCards - 1) * 20) / visibleCards
    container.scrollLeft = activePage * (cardWidth + 20)
  }, [activePage, visibleCards])

  function handleScroll() {
    const container = carouselRef.current

    if (!container) {
      return
    }

    const cardWidth = (container.clientWidth - (visibleCards - 1) * 20) / visibleCards
    const nextPage = Math.round(container.scrollLeft / (cardWidth + 20))

    setActivePage(Math.max(0, Math.min(nextPage, maxPage)))
  }

  return (
    <section id="testimonials" className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-[95px]">
      <div className="flex w-full flex-col gap-[80px]">
        <div className="flex flex-col items-center gap-6">
          <Badge>{section.badge}</Badge>

          <h2 className="max-w-[760px] whitespace-pre-line text-center text-[44px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[54px]">
            {section.title}
          </h2>
        </div>

        <div className="flex flex-col gap-8">
          {state.status === "error" && !items.length ? (
            <p className="text-center text-[18px] leading-[1.5] text-grey-50">{t("home.loadError")}</p>
          ) : (
            <>
              <div
                ref={carouselRef}
                onScroll={handleScroll}
                className="hide-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
              >
                {(items.length
                  ? items
                  : Array.from({ length: visibleCards }, (_, index) => ({
                      key: `testimonial-skeleton-${index}`,
                      quote: "",
                      author: "",
                      role: "",
                      avatar: "",
                      rating: 5,
                    }))).map((item, index) => (
                  <article
                    key={item.key}
                    className="flex min-h-[356px] snap-start flex-col justify-between rounded-[20px] bg-ink p-6 md:min-h-[390px] md:p-8"
                    style={{
                      flex: `0 0 calc((100% - ${(visibleCards - 1) * 20}px) / ${visibleCards})`,
                    }}
                  >
                    {items.length ? (
                      <>
                        <div className="flex flex-col gap-6">
                          <div className="flex items-center gap-1 text-white">
                            {Array.from({ length: item.rating }).map((_, starIndex) => (
                              <StarIcon key={`${item.key}-${starIndex}`} />
                            ))}
                          </div>

                          <p className="text-[16px] font-normal leading-[1.6] tracking-[-0.02em] text-white md:text-[18px]">
                            {item.quote}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 pt-8">
                          <img
                            src={item.avatar}
                            alt={item.author}
                            className="h-[50px] w-[50px] rounded-full object-cover"
                          />
                          <div className="flex flex-col gap-1">
                            <span className="text-[16px] font-medium leading-none tracking-[-0.03em] text-white">
                              {item.author}
                            </span>
                            <span className="text-[14px] font-normal leading-[1.4] tracking-[-0.01em] text-grey-100">
                              {item.role}
                            </span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex h-full flex-col justify-between">
                        <div className="flex flex-col gap-6">
                          <div className="flex items-center gap-1 text-white/40">
                            {Array.from({ length: 5 }).map((_, starIndex) => (
                              <StarIcon key={`skeleton-star-${index}-${starIndex}`} />
                            ))}
                          </div>
                          <div className="flex flex-col gap-3">
                            <div className="h-4 w-full rounded-full bg-white/8" />
                            <div className="h-4 w-[92%] rounded-full bg-white/8" />
                            <div className="h-4 w-[84%] rounded-full bg-white/8" />
                            <div className="h-4 w-[76%] rounded-full bg-white/8" />
                          </div>
                        </div>
                        <div className="flex items-center gap-4 pt-8">
                          <div className="h-[50px] w-[50px] rounded-full bg-white/8" />
                          <div className="flex flex-1 flex-col gap-2">
                            <div className="h-4 w-[120px] rounded-full bg-white/8" />
                            <div className="h-3.5 w-[72px] rounded-full bg-white/8" />
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>

              <div className="flex items-center justify-center gap-5">
                <div className="rounded-xl bg-[#030303] p-2">
                  <div className="flex items-center gap-2">
                    {items.length ? (
                      Array.from({ length: maxPage + 1 }).map((_, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setActivePage(index)}
                          className={`h-2.5 rounded-full transition-all duration-300 ${
                            index === activePage
                              ? "w-6 bg-white"
                              : "w-2.5 bg-white/30 hover:bg-white/50"
                          }`}
                          aria-label={`${index + 1}`}
                        />
                      ))
                    ) : (
                      <p className="text-[14px] leading-[1.5] text-grey-100">{t("home.loading")}</p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
