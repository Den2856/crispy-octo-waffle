import { startTransition, useEffect, useState } from "react"
import { fetchNewsArticles } from "../api/news"
import Footer from "../components/Footer"
import Header from "../components/Header"
import NewsCard from "../components/news/NewsCard"
import NewsSectionHeading from "../components/news/NewsSectionHeading"
import { useI18n } from "../i18n"
import type { NewsArticlePreview } from "../types/news"
import { getNewsPageCopy } from "../utils/news"
import { readSessionCache, writeSessionCache } from "../utils/session-cache"

type RequestState = {
  status: "loading" | "success" | "error"
  data: NewsArticlePreview[]
}

function getNewsCacheKey(locale: string) {
  return `luxerra:news:${locale}`
}

export default function News() {
  const { locale, t } = useI18n()
  const pageCopy = getNewsPageCopy(locale)
  const cachedArticles = readSessionCache<NewsArticlePreview[]>(getNewsCacheKey(locale))
  const [state, setState] = useState<RequestState>({
    status: cachedArticles?.length ? "success" : "loading",
    data: cachedArticles || [],
  })

  useEffect(() => {
    const controller = new AbortController()
    const cacheKey = getNewsCacheKey(locale)
    const cachedValue = readSessionCache<NewsArticlePreview[]>(cacheKey)

    if (!cachedValue?.length) {
      setState({
        status: "loading",
        data: [],
      })
    }

    fetchNewsArticles(locale, controller.signal)
      .then((articles) => {
        writeSessionCache(cacheKey, articles)

        startTransition(() => {
          setState({
            status: "success",
            data: articles,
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
        <section className="mx-auto flex w-full  max-w-[1440px] flex-col gap-[60px] px-5 pt-10 md:gap-[80px] md:px-10 md:pt-16">
          <NewsSectionHeading
            title={pageCopy.listTitle}
            mobileTitle={pageCopy.listMobileTitle}
            description={pageCopy.listDescription}
          />

          {state.status === "error" && !state.data.length ? (
            <p className="text-[18px] leading-[1.6] tracking-[-0.02em] text-grey-100">
              {t("news.loadError")}
            </p>
          ) : null}

          {state.status === "loading" && !state.data.length ? (
            <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="flex flex-col gap-5">
                  <div className="h-[430px] animate-pulse rounded-[30px] bg-dark md:h-[440px] min-[1200px]:h-[447px]" />
                  <div className="flex flex-col gap-2">
                    <div className="h-4 w-28 animate-pulse rounded-full bg-dark" />
                    <div className="h-8 w-full animate-pulse rounded-full bg-dark" />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {state.data.length ? (
            <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
              {state.data.map((article) => (
                <NewsCard
                  key={article.slug}
                  article={article}
                  locale={locale}
                  imageHeightClassName="h-[430px] md:h-[440px] min-[1200px]:h-[447px]"
                />
              ))}
            </div>
          ) : null}
        </section>
      </main>

      <Footer />
    </div>
  )
}
