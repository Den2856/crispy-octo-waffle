import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { useAuth } from "./Auth"

type VehicleInteractionType = "favorite" | "compare" | "detail_view"

export type VehicleInteraction = {
  slug: string
  score: number
  favoriteCount: number
  compareCount: number
  detailViewCount: number
  lastInteractedAt: number
}

type VehicleInteractionState = {
  storageKey: string
  items: VehicleInteraction[]
}

type VehicleSelectionContextValue = {
  favoriteSlugs: string[]
  compareSlugs: string[]
  vehicleInteractions: VehicleInteraction[]
  maxCompareItems: number
  hasVehicleRecommendationSignals: boolean
  isFavorite: (slug: string) => boolean
  isCompared: (slug: string) => boolean
  toggleFavorite: (slug: string) => void
  toggleCompare: (slug: string) => void
  setCompareSlot: (slotIndex: number, slug: string) => void
  clearCompare: () => void
  recordVehicleView: (slug: string) => void
  getVehicleRecommendationScore: (slug: string) => number
}

const favoriteStorageKey = "luxerra:favorites:v1"
const compareStorageKey = "luxerra:compare:v1"
const interactionStorageKeyPrefix = "luxerra:vehicle-interactions:v1"
const maxCompareItems = 2

const VehicleSelectionContext = createContext<VehicleSelectionContextValue | null>(null)

function readStoredSlugs(storageKey: string) {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey) || "[]")
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      : []
  } catch {
    return []
  }
}

function uniqueSlugs(slugs: string[]) {
  return Array.from(new Set(slugs.filter(Boolean)))
}

function writeStoredSlugs(storageKey: string, slugs: string[]) {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.setItem(storageKey, JSON.stringify(uniqueSlugs(slugs)))
}

function getInteractionStorageKey(userId?: string) {
  return `${interactionStorageKeyPrefix}:${userId || "guest"}`
}

function normalizeInteraction(item: unknown): VehicleInteraction | null {
  if (!item || typeof item !== "object") {
    return null
  }

  const value = item as Partial<VehicleInteraction>
  const slug = typeof value.slug === "string" ? value.slug.trim() : ""

  if (!slug) {
    return null
  }

  return {
    slug,
    score: Number.isFinite(value.score) ? Math.max(0, Number(value.score)) : 0,
    favoriteCount: Number.isFinite(value.favoriteCount) ? Math.max(0, Number(value.favoriteCount)) : 0,
    compareCount: Number.isFinite(value.compareCount) ? Math.max(0, Number(value.compareCount)) : 0,
    detailViewCount: Number.isFinite(value.detailViewCount) ? Math.max(0, Number(value.detailViewCount)) : 0,
    lastInteractedAt: Number.isFinite(value.lastInteractedAt)
      ? Math.max(0, Number(value.lastInteractedAt))
      : 0,
  }
}

function readStoredInteractions(storageKey: string) {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey) || "[]")
    return Array.isArray(parsed)
      ? parsed
          .map(normalizeInteraction)
          .filter((item): item is VehicleInteraction => Boolean(item))
          .sort((left, right) => right.lastInteractedAt - left.lastInteractedAt)
      : []
  } catch {
    return []
  }
}

function writeStoredInteractions(storageKey: string, interactions: VehicleInteraction[]) {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.setItem(storageKey, JSON.stringify(interactions.slice(0, 64)))
}

function getInteractionWeight(type: VehicleInteractionType) {
  if (type === "favorite") {
    return 12
  }

  if (type === "compare") {
    return 8
  }

  return 3
}

function applyVehicleInteraction(
  interactions: VehicleInteraction[],
  slug: string,
  type: VehicleInteractionType,
) {
  const normalizedSlug = slug.trim()

  if (!normalizedSlug) {
    return interactions
  }

  const now = Date.now()
  const weight = getInteractionWeight(type)
  const existing = interactions.find((interaction) => interaction.slug === normalizedSlug)
  const nextInteraction: VehicleInteraction = {
    slug: normalizedSlug,
    score: (existing?.score || 0) + weight,
    favoriteCount: (existing?.favoriteCount || 0) + (type === "favorite" ? 1 : 0),
    compareCount: (existing?.compareCount || 0) + (type === "compare" ? 1 : 0),
    detailViewCount: (existing?.detailViewCount || 0) + (type === "detail_view" ? 1 : 0),
    lastInteractedAt: now,
  }

  return [
    nextInteraction,
    ...interactions.filter((interaction) => interaction.slug !== normalizedSlug),
  ]
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score
      }

      return right.lastInteractedAt - left.lastInteractedAt
    })
    .slice(0, 64)
}

export function VehicleSelectionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const interactionStorageKey = getInteractionStorageKey(user?.id)
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>(() =>
    uniqueSlugs(readStoredSlugs(favoriteStorageKey)),
  )
  const [compareSlugs, setCompareSlugs] = useState<string[]>(() =>
    uniqueSlugs(readStoredSlugs(compareStorageKey)).slice(0, maxCompareItems),
  )
  const [vehicleInteractionState, setVehicleInteractionState] = useState<VehicleInteractionState>(() => ({
    storageKey: interactionStorageKey,
    items: readStoredInteractions(interactionStorageKey),
  }))

  useEffect(() => {
    writeStoredSlugs(favoriteStorageKey, favoriteSlugs)
  }, [favoriteSlugs])

  useEffect(() => {
    writeStoredSlugs(compareStorageKey, compareSlugs.slice(0, maxCompareItems))
  }, [compareSlugs])

  useEffect(() => {
    setVehicleInteractionState({
      storageKey: interactionStorageKey,
      items: readStoredInteractions(interactionStorageKey),
    })
  }, [interactionStorageKey])

  useEffect(() => {
    writeStoredInteractions(vehicleInteractionState.storageKey, vehicleInteractionState.items)
  }, [vehicleInteractionState])

  const recordVehicleInteraction = useCallback((slug: string, type: VehicleInteractionType) => {
    setVehicleInteractionState((current) => ({
      ...current,
      items: applyVehicleInteraction(current.items, slug, type),
    }))
  }, [])

  const vehicleInteractionScoreBySlug = useMemo(() => {
    return new Map(
      vehicleInteractionState.items.map((interaction) => [interaction.slug, interaction.score]),
    )
  }, [vehicleInteractionState.items])

  const value = useMemo<VehicleSelectionContextValue>(() => {
    function isFavorite(slug: string) {
      return favoriteSlugs.includes(slug)
    }

    function isCompared(slug: string) {
      return compareSlugs.includes(slug)
    }

    function toggleFavorite(slug: string) {
      if (!favoriteSlugs.includes(slug)) {
        recordVehicleInteraction(slug, "favorite")
      }

      setFavoriteSlugs((current) =>
        current.includes(slug)
          ? current.filter((item) => item !== slug)
          : uniqueSlugs([...current, slug]),
      )
    }

    function toggleCompare(slug: string) {
      if (!compareSlugs.includes(slug)) {
        recordVehicleInteraction(slug, "compare")
      }

      setCompareSlugs((current) => {
        if (current.includes(slug)) {
          return current.filter((item) => item !== slug)
        }

        const next = uniqueSlugs([...current, slug])
        return next.length > maxCompareItems ? next.slice(next.length - maxCompareItems) : next
      })
    }

    function setCompareSlot(slotIndex: number, slug: string) {
      recordVehicleInteraction(slug, "compare")

      setCompareSlugs((current) => {
        const next = [...current]
        next[slotIndex] = slug
        return uniqueSlugs(next).slice(0, maxCompareItems)
      })
    }

    function clearCompare() {
      setCompareSlugs([])
    }

    function recordVehicleView(slug: string) {
      recordVehicleInteraction(slug, "detail_view")
    }

    function getVehicleRecommendationScore(slug: string) {
      return vehicleInteractionScoreBySlug.get(slug) || 0
    }

    return {
      favoriteSlugs,
      compareSlugs,
      vehicleInteractions: vehicleInteractionState.items,
      maxCompareItems,
      hasVehicleRecommendationSignals: vehicleInteractionState.items.some(
        (interaction) => interaction.score > 0,
      ),
      isFavorite,
      isCompared,
      toggleFavorite,
      toggleCompare,
      setCompareSlot,
      clearCompare,
      recordVehicleView,
      getVehicleRecommendationScore,
    }
  }, [
    compareSlugs,
    favoriteSlugs,
    recordVehicleInteraction,
    vehicleInteractionScoreBySlug,
    vehicleInteractionState.items,
  ])

  return (
    <VehicleSelectionContext.Provider value={value}>
      {children}
    </VehicleSelectionContext.Provider>
  )
}

export function useVehicleSelection() {
  const context = useContext(VehicleSelectionContext)

  if (!context) {
    throw new Error("useVehicleSelection must be used inside VehicleSelectionProvider")
  }

  return context
}
