import { startTransition, useEffect, useState } from "react"
import { fetchFeaturedVehicles, fetchVehicles } from "../api/vehicles"
import type { Locale } from "../i18n"
import type { VehicleCard } from "../types/vehicle"
import { readSessionCache, writeSessionCache } from "../utils/session-cache"

export type VehiclesState = {
  status: "loading" | "success" | "error"
  data: VehicleCard[]
}

type UseVehiclesOptions = {
  featuredOnly?: boolean
}

const vehiclesCacheVersion = "v10"

function getVehiclesCacheKey(locale: Locale, featuredOnly: boolean) {
  return `luxerra:vehicles:${vehiclesCacheVersion}:${locale}:${featuredOnly ? "featured" : "all"}`
}

export function useVehicles(locale: Locale, options: UseVehiclesOptions = {}) {
  const featuredOnly = options.featuredOnly ?? false
  const cacheKey = getVehiclesCacheKey(locale, featuredOnly)
  const [vehiclesState, setVehiclesState] = useState<VehiclesState>(() => {
    const cachedVehicles = readSessionCache<VehicleCard[]>(cacheKey)

    if (cachedVehicles?.length) {
      return {
        status: "success",
        data: cachedVehicles,
      }
    }

    return {
      status: "loading",
      data: [],
    }
  })

  useEffect(() => {
    const controller = new AbortController()
    const nextCacheKey = getVehiclesCacheKey(locale, featuredOnly)
    const cachedVehicles = readSessionCache<VehicleCard[]>(nextCacheKey)
    const requestVehicles = featuredOnly ? fetchFeaturedVehicles : fetchVehicles

    if (cachedVehicles?.length) {
      setVehiclesState({
        status: "success",
        data: cachedVehicles,
      })
    } else {
      setVehiclesState({
        status: "loading",
        data: [],
      })
    }

    void requestVehicles(locale, controller.signal)
      .then((vehicles) => {
        writeSessionCache(nextCacheKey, vehicles)

        startTransition(() => {
          setVehiclesState({
            status: "success",
            data: vehicles,
          })
        })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        console.error(error)
        setVehiclesState((current) => ({
          status: current.data.length ? "success" : "error",
          data: current.data,
        }))
      })

    return () => controller.abort()
  }, [featuredOnly, locale])

  return vehiclesState
}
