import { startTransition, useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { fetchNewsArticle } from "../api/news"
import Footer from "../components/Footer"
import Header from "../components/Header"
import NewsCard from "../components/news/NewsCard"
import NewsSectionHeading from "../components/news/NewsSectionHeading"
import { useI18n } from "../i18n"
import type { NewsArticle as NewsArticleType } from "../types/news"
import { formatNewsDate, getNewsPageCopy } from "../utils/news"
import { readSessionCache, writeSessionCache } from "../utils/session-cache"
import { ChevronLeft } from "lucide-react"

type RequestState = {
  status: "loading" | "success" | "error" | "not-found"
  article: NewsArticleType | null
}

function getNewsArticleCacheKey(locale: string, slug: string) {
  return `luxerra:news:${locale}:${slug}`
}


export default function NewsArticle() {

  const { slug = "" } = useParams()
  const { locale, t } = useI18n()
  const pageCopy = getNewsPageCopy(locale)
  const cachedArticle = readSessionCache<NewsArticleType>(getNewsArticleCacheKey(locale, slug))
  const [state, setState] = useState<RequestState>({
    status: cachedArticle ? "success" : "loading",
    article: cachedArticle,
  })

  useEffect(() => {
    const controller = new AbortController()
    const articleCacheKey = getNewsArticleCacheKey(locale, slug)
    const cachedArticleValue = readSessionCache<NewsArticleType>(articleCacheKey)

    if (!cachedArticleValue) {
      setState({
        status: "loading",
        article: null,
      })
    }

    fetchNewsArticle(slug, locale, controller.signal)
      .then((article) => {
        writeSessionCache(articleCacheKey, article)

        startTransition(() => {
          setState({
            status: "success",
            article,
          })
        })
      })
      .catch((error) => {
        if (controller.signal.aborted || cachedArticleValue) {
          return
        }

        const message = error instanceof Error ? error.message : ""

        startTransition(() => {
          setState({
            status: message === "News article not found" ? "not-found" : "error",
            article: null,
          })
        })
      })

    return () => controller.abort()
  }, [locale, slug])

  return (
    <div className="relative min-h-screen bg-black-50 text-white">
      <div className="absolute inset-x-0 top-0 z-40">
        <Header />
      </div>

      <main className="relative z-10 px-0 pb-[100px] pt-[118px] md:pb-[140px] md:pt-[145px]">
        {state.status === "loading" ? (
          <section className="mx-auto flex min-h-[60vh] w-full max-w-[650px] flex-col gap-6 px-5 pt-12 md:px-10">
            <p className="text-[18px] leading-[1.6] tracking-[-0.02em] text-grey-100">
              {t("news.detailLoading")}
            </p>
            <div className="h-[250px] animate-pulse rounded-[30px] bg-dark md:h-[400px]" />
          </section>
        ) : null}

        {state.status === "success" && state.article ? (
          <div className="mx-auto flex w-full flex-col items-center gap-[100px] pt-10 md:gap-[150px] md:pt-16">
            <section className="flex w-full max-w-[650px] flex-col gap-10 px-5 md:px-10">
              <div className="flex flex-col gap-[18px]">
                <Link
                  to="/news"
                  className="inline-flex w-fit items-center gap-1.5 text-[16px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-100 transition-colors duration-300 hover:text-white"
                >
                  <ChevronLeft size={14} />
                  {pageCopy.backToNewsLabel}
                </Link>

                <div className="flex flex-col items-start gap-[15px]">
                  <h1 className="w-full text-left text-[46px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[64px]">
                    {state.article.title}
                  </h1>

                  <p className="text-[16px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-100 md:text-[18px]">
                    {formatNewsDate(locale, state.article.date)}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-[30px] bg-dark">
                <img
                  src={state.article.image}
                  alt={state.article.imageAlt}
                  className="h-[250px] w-full object-cover md:h-[400px]"
                />
              </div>

              <div className="flex max-w-[630px] flex-col gap-5">
                {state.article.paragraphs.map((paragraph, index) => (
                  <p
                    key={`${state.article?.slug}-${index}`}
                    className="text-[16px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-100 md:text-[18px]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>

            <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-[60px] px-5 md:gap-[80px] md:px-10">
              <NewsSectionHeading
                title={pageCopy.recommendedTitle}
                mobileTitle={pageCopy.recommendedMobileTitle}
                actionLabel={pageCopy.exploreLabel}
                actionTo="/news"
              />

              <div className="grid grid-cols-1 gap-[15px] md:grid-cols-2 min-[1200px]:grid-cols-3">
                {state.article.recommendedArticles.map((recommendedArticle) => (
                  <NewsCard
                    key={recommendedArticle.slug}
                    article={recommendedArticle}
                    locale={locale}
                    imageHeightClassName="h-[430px] md:h-[440px] min-[1200px]:h-[447px]"
                  />
                ))}
              </div>
            </section>
          </div>
        ) : null}

        {state.status === "error" ? (
          <section className="mx-auto flex min-h-[60vh] w-full max-w-[1200px] flex-col justify-center px-5 pt-12 md:px-10">
            <div className="max-w-[560px]">
              <h1 className="text-[46px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[64px]">
                {t("news.detailError")}
              </h1>

              <Link
                to="/news"
                className="mt-8 inline-flex items-center gap-2 text-[16px] leading-[1.5] text-grey-50 transition-colors duration-300 hover:text-white"
              >
                <ChevronLeft size={14} />
                {pageCopy.backToNewsLabel}
              </Link>
            </div>
          </section>
        ) : null}

        {state.status === "not-found" ? (
          <section className="mx-auto flex min-h-[60vh] w-full max-w-[1200px] flex-col justify-center px-5 pt-12 md:px-10">
            <div className="max-w-[560px]">
              <h1 className="text-[46px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[64px]">
                {pageCopy.notFoundTitle}
              </h1>

              <p className="mt-5 text-[18px] font-normal leading-[1.6] tracking-[-0.02em] text-grey-50">
                {pageCopy.notFoundDescription}
              </p>

              <Link
                to="/news"
                className="mt-8 inline-flex items-center gap-2 text-[16px] leading-[1.5] text-grey-50 transition-colors duration-300 hover:text-white"
              >
                <ChevronLeft size={14} />
                {pageCopy.backToNewsLabel}
              </Link>
            </div>
          </section>
        ) : null}
      </main>

      <Footer />
    </div>
  )
}
