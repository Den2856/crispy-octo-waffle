import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { fetchPublicSettings } from "../api/settings"
import type { AppSettings } from "../types/settings"
import {
  defaultCurrencySettings,
  formatCurrencyAmount,
  setActiveCurrencySettings,
} from "../utils/currency"

type CurrencyContextValue = {
  settings: AppSettings
  status: "loading" | "ready" | "error"
  refreshSettings: () => Promise<AppSettings>
  setSettings: (settings: AppSettings) => void
  formatMoney: (amountUsd: number, options?: { compact?: boolean }) => string
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null)

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useState<AppSettings>(defaultCurrencySettings)
  const [status, setStatus] = useState<CurrencyContextValue["status"]>("loading")

  const applySettings = useCallback((nextSettings: AppSettings) => {
    setActiveCurrencySettings(nextSettings)
    setSettingsState(nextSettings)
  }, [])

  const refreshSettings = useCallback(async () => {
    const nextSettings = await fetchPublicSettings()
    applySettings(nextSettings)
    setStatus("ready")
    return nextSettings
  }, [applySettings])

  useEffect(() => {
    const controller = new AbortController()

    fetchPublicSettings(controller.signal)
      .then((nextSettings) => {
        applySettings(nextSettings)
        setStatus("ready")
      })
      .catch((error) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return
        }

        applySettings(defaultCurrencySettings)
        setStatus("error")
      })

    return () => controller.abort()
  }, [applySettings])

  const value = useMemo<CurrencyContextValue>(
    () => ({
      settings,
      status,
      refreshSettings,
      setSettings: applySettings,
      formatMoney: (amountUsd, options = {}) =>
        formatCurrencyAmount(amountUsd, {
          compact: options.compact,
          settings,
        }),
    }),
    [applySettings, refreshSettings, settings, status],
  )

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
}

export function useCurrency() {
  const context = useContext(CurrencyContext)

  if (!context) {
    throw new Error("useCurrency must be used within CurrencyProvider")
  }

  return context
}
