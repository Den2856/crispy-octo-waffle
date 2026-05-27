import type { Locale } from "../i18n"
import type { NewsArticle, NewsArticlePreview } from "../types/news"
import { request } from "./request"

export function fetchNewsArticles(locale: Locale, signal?: AbortSignal) {
  return request<NewsArticlePreview[]>("/api/news", locale, signal)
}

export function fetchNewsArticle(slug: string, locale: Locale, signal?: AbortSignal) {
  return request<NewsArticle>(`/api/news/${slug}`, locale, signal)
}
