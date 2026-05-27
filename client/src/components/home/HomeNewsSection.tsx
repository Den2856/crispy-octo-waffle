import { startTransition, useEffect, useState } from "react"
import { fetchNewsArticles } from "../../api/news"
import { useI18n } from "../../i18n"
import type { NewsArticlePreview } from "../../types/news"
import { getNewsPageCopy } from "../../utils/news"
import { readSessionCache, writeSessionCache } from "../../utils/session-cache"
import NewsCard from "../news/NewsCard"
import NewsSectionHeading from "../news/NewsSectionHeading"

type RequestState = {
  status: "loading" | "success" | "error"
  data: NewsArticlePreview[]
}

function getNewsCacheKey(locale: string) {
  return `luxerra:news:${locale}`
}

export default function HomeNewsSection() {
  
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

  const articles = state.data.slice(0, 3)

  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 md:gap-[80px] md:px-10">
      <div className="flex w-full flex-col gap-10 md:gap-[80px]">
        <NewsSectionHeading
          title={pageCopy.homeTitle}
          mobileTitle={pageCopy.homeMobileTitle}
          actionLabel={pageCopy.exploreLabel}
          actionTo="/news"
        />

        {state.status === "error" && !articles.length ? (
          <p className="text-[18px] leading-[1.6] tracking-[-0.02em] text-grey-100">
            {t("news.loadError")}
          </p>
        ) : null}

        {state.status === "loading" && !articles.length ? (
          <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex flex-col gap-5">
                <div className="h-[385px] animate-pulse rounded-[30px] bg-dark md:h-[393px] min-[1200px]:h-[400px]" />
                <div className="flex flex-col gap-2">
                  <div className="h-4 w-28 animate-pulse rounded-full bg-dark" />
                  <div className="h-8 w-full animate-pulse rounded-full bg-dark" />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {articles.length ? (
          <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
            {articles.map((article) => (
              <NewsCard
                key={article.slug}
                article={article}
                locale={locale}
                imageHeightClassName="h-[385px] md:h-[393px] min-[1200px]:h-[400px]"
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}
