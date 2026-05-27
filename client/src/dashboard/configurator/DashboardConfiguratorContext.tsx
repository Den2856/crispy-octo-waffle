import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { dashboardPresetMap, type DashboardPreset, type DashboardSidebarMode, type DashboardSurface, } from "./presets"

type DashboardPreferences = {
  preset: DashboardPreset
  surface: DashboardSurface
  sidebarMode: DashboardSidebarMode
}

type DashboardConfiguratorContextValue = {
  preset: DashboardPreset
  presetConfig: (typeof dashboardPresetMap)[DashboardPreset]
  surface: DashboardSurface
  sidebarMode: DashboardSidebarMode
  sidebarWidthPx: number
  isSidebarMinimized: boolean
  isConfiguratorOpen: boolean
  openConfigurator: () => void
  closeConfigurator: () => void
  setPreset: (preset: DashboardPreset) => void
  setSurface: (surface: DashboardSurface) => void
  setSidebarMode: (mode: DashboardSidebarMode) => void
}

const STORAGE_KEY = "luxerra-dashboard-configurator"

const defaultPreferences: DashboardPreferences = {
  preset: "purple",
  surface: "filled",
  sidebarMode: "default",
}

const DashboardConfiguratorContext = createContext<DashboardConfiguratorContextValue | null>(null)

function readStoredPreferences(): DashboardPreferences {
  if (typeof window === "undefined") {
    return defaultPreferences
  }

  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY)

    if (!rawValue) {
      return defaultPreferences
    }

    const parsedValue = JSON.parse(rawValue) as Partial<DashboardPreferences>

    return {
      preset: parsedValue.preset && parsedValue.preset in dashboardPresetMap ? parsedValue.preset : defaultPreferences.preset,
      surface: parsedValue.surface === "transparent" ? "transparent" : "filled",
      sidebarMode: parsedValue.sidebarMode === "minimized" ? "minimized" : "default",
    }
  } catch {
    return defaultPreferences
  }
}

export function DashboardConfiguratorProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<DashboardPreferences>(() => readStoredPreferences())
  const [isConfiguratorOpen, setIsConfiguratorOpen] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") {
      return
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
  }, [preferences])

  const value = useMemo<DashboardConfiguratorContextValue>(
    () => ({
      preset: preferences.preset,
      presetConfig: dashboardPresetMap[preferences.preset],
      surface: preferences.surface,
      sidebarMode: preferences.sidebarMode,
      sidebarWidthPx: preferences.sidebarMode === "minimized" ? 112 : 300,
      isSidebarMinimized: preferences.sidebarMode === "minimized",
      isConfiguratorOpen,
      openConfigurator: () => setIsConfiguratorOpen(true),
      closeConfigurator: () => setIsConfiguratorOpen(false),
      setPreset: (preset) => {
        setPreferences((current) => ({
          ...current,
          preset,
        }))
      },
      setSurface: (surface) => {
        setPreferences((current) => ({
          ...current,
          surface,
        }))
      },
      setSidebarMode: (sidebarMode) => {
        setPreferences((current) => ({
          ...current,
          sidebarMode,
        }))
      },
    }),
    [isConfiguratorOpen, preferences],
  )

  return (
    <DashboardConfiguratorContext.Provider value={value}>
      {children}
    </DashboardConfiguratorContext.Provider>
  )
}

export function useDashboardConfigurator() {
  const context = useContext(DashboardConfiguratorContext)

  if (!context) {
    throw new Error("useDashboardConfigurator must be used within DashboardConfiguratorProvider")
  }

  return context
}
