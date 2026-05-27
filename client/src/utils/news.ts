import { getDictionaryValue, type Locale } from "../i18n"
import type { NewsPageCopy } from "../types/news"

export function getNewsPageCopy(locale: Locale) {
  return getDictionaryValue<NewsPageCopy>(locale, "newsPage")
}

export function formatNewsDate(locale: Locale, date: string) {
  const formatter = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  })

  return formatter.format(new Date(date))
}
