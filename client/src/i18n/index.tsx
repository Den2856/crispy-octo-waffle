import { createContext, useContext, useEffect, useState, type ReactNode, } from "react"
import en from "./dictionaries/en"
import ru from "./dictionaries/ru"

const DEFAULT_LOCALE = "en"
const LOCALE_STORAGE_KEY = "luxerra-locale"

type MessageTree = {
  [key: string]: MessageValue
}

type MessageValue = string | number | boolean | MessageTree | readonly MessageValue[]

const dictionaries = {
  ru,
  en,
} as const

export type Locale = keyof typeof dictionaries

type I18nContextValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: <T = string>(key: string) => T
}

const I18nContext = createContext<I18nContextValue | null>(null)

function getInitialLocale(): Locale {
  if (typeof window === "undefined") {
    return DEFAULT_LOCALE
  }

  const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY)

  if (savedLocale === "ru" || savedLocale === "en") {
    return savedLocale
  }

  return DEFAULT_LOCALE
}

function getMessage<T = string>(dictionary: MessageTree, key: string): T {
  const value = key.split(".").reduce<unknown>((current, segment) => {
    if (current && typeof current === "object") {
      return (current as Record<string, unknown>)[segment]
    }

    return undefined
  }, dictionary)

  return (value === undefined ? key : value) as T
}

export function getDictionaryValue<T = string>(locale: Locale, key: string): T {
  const dictionary = dictionaries[locale] as unknown as MessageTree
  return getMessage<T>(dictionary, key)
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(getInitialLocale)

  useEffect(() => {
    document.documentElement.lang = locale
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  }, [locale])

  const dictionary = dictionaries[locale] as unknown as MessageTree

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        t: (key) => getMessage(dictionary, key),
      }}
    >
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)

  if (!context) {
    throw new Error("useI18n must be used within I18nProvider")
  }

  return context
}

export { DEFAULT_LOCALE, dictionaries, LOCALE_STORAGE_KEY }
