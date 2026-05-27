import { useEffect, useMemo, useState } from "react"
import { useVehicles } from "../../hooks/useVehicles"
import { useVehicleSelection, type VehicleInteraction } from "../../context/VehicleSelection"
import { useI18n } from "../../i18n"
import type { VehicleCard, VehicleImage } from "../../types/vehicle"
import VehicleCardItem, { formatVehicleDailyPriceLabel } from "../ui/VehicleCardItem"
import VehicleExpandedCard from "../ui/VehicleExpandedCard"
import VehicleFilterSelect from "../ui/VehicleFilterSelect"

type VehicleCatalogSectionProps = {
  standalone?: boolean
  featuredOnly?: boolean
  personalized?: boolean
}

type FiltersState = {
  brand: string
  carType: string
  transmission: string
  price: string
}

const initialFilters: FiltersState = {
  brand: "",
  carType: "",
  transmission: "",
  price: "",
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

function getCatalogColumnCount() {
  if (typeof window === "undefined") {
    return 1
  }

  if (window.innerWidth >= 1024) {
    return 3
  }

  if (window.innerWidth >= 768) {
    return 2
  }

  return 1
}

function getUniqueOptions(values: string[]) {
  return Array.from(new Set(values))
    .sort((left, right) => left.localeCompare(right))
    .map((value) => ({
      value,
      label: value,
    }))
}

function getBrandLogoSrc(brand: string) {
  return brand.toLowerCase() === "bmw" ? "/make/bmw.png" :
         brand.toLowerCase() === "audi" ? "/make/audi.png" :
         brand.toLowerCase() === "mercedes-benz" ? "/make/mercedes.png" :
         undefined
}

function getBrandOptions(values: string[]) {
  return getUniqueOptions(values).map((option) => ({
    ...option,
    iconSrc: getBrandLogoSrc(option.value),
    iconAlt: option.label,
  }))
}

function getPriceOptions(vehicles: VehicleCard[], locale: "ru" | "en") {
  const usedPrices = new Set<number>()

  return [...vehicles]
    .sort((left, right) => left.dailyPriceUsd - right.dailyPriceUsd)
    .filter((vehicle) => {
      if (usedPrices.has(vehicle.dailyPriceUsd)) {
        return false
      }

      usedPrices.add(vehicle.dailyPriceUsd)
      return true
    })
    .map((vehicle) => ({
      value: String(vehicle.dailyPriceUsd),
      label: formatVehicleDailyPriceLabel(vehicle, locale),
    }))
}

function getRearVehicleImage(vehicle: VehicleCard): VehicleImage | null {
  const images = [
    ...(vehicle.gallery || []),
    {
      src: vehicle.image,
      alt: vehicle.imageAlt,
    },
  ]

  return (
    images.find((image) => /rear/i.test(image.src) || /rear/i.test(image.alt)) ||
    null
  )
}

function normalizeComparableValue(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim()
}

function getDefaultHomeVehicles(vehicles: VehicleCard[]) {
  const featuredVehicles = vehicles.filter((vehicle) => vehicle.isFeatured)

  return featuredVehicles.length ? featuredVehicles : vehicles.slice(0, 6)
}

function getVehicleSimilarityRatio(source: VehicleCard, candidate: VehicleCard) {
  if (source.slug === candidate.slug) {
    return 3
  }

  let ratio = 0

  if (normalizeComparableValue(source.brand) === normalizeComparableValue(candidate.brand)) {
    ratio += 1.8
  }

  if (normalizeComparableValue(source.carType) === normalizeComparableValue(candidate.carType)) {
    ratio += 1.35
  }

  if (normalizeComparableValue(source.engineType) === normalizeComparableValue(candidate.engineType)) {
    ratio += 0.9
  }

  if (normalizeComparableValue(source.transmission) === normalizeComparableValue(candidate.transmission)) {
    ratio += 0.35
  }

  const maxPrice = Math.max(source.dailyPriceUsd, candidate.dailyPriceUsd, 1)
  const priceAffinity = Math.max(0, 1 - Math.abs(source.dailyPriceUsd - candidate.dailyPriceUsd) / maxPrice)

  return ratio + priceAffinity * 0.55
}

function getPersonalizedVehicles(
  vehicles: VehicleCard[],
  interactions: VehicleInteraction[],
  directScoreForSlug: (slug: string) => number,
) {
  const defaultVehicles = getDefaultHomeVehicles(vehicles)
  const limit = Math.max(defaultVehicles.length, 6)
  const vehicleBySlug = new Map(vehicles.map((vehicle) => [vehicle.slug, vehicle]))
  const rankedVehicles = vehicles
    .map((vehicle) => {
      const score = interactions.reduce((total, interaction) => {
        const sourceVehicle = vehicleBySlug.get(interaction.slug)

        if (!sourceVehicle) {
          return total
        }

        return total + interaction.score * getVehicleSimilarityRatio(sourceVehicle, vehicle)
      }, directScoreForSlug(vehicle.slug) * 2)

      return {
        vehicle,
        score,
      }
    })
    .filter((item) => item.score > 0)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score
      }

      return left.vehicle.dailyPriceUsd - right.vehicle.dailyPriceUsd
    })
    .map((item) => item.vehicle)

  const result = [...rankedVehicles]

  for (const vehicle of defaultVehicles) {
    if (result.length >= limit) {
      break
    }

    if (!result.some((item) => item.slug === vehicle.slug)) {
      result.push(vehicle)
    }
  }

  return result.slice(0, limit)
}

export default function VehicleCatalogSection({
  standalone = false,
  featuredOnly = false,
  personalized = false,
}: VehicleCatalogSectionProps) {

  const { locale, t } = useI18n()
  const {
    getVehicleRecommendationScore,
    hasVehicleRecommendationSignals,
    vehicleInteractions,
  } = useVehicleSelection()
  const vehiclesState = useVehicles(locale, { featuredOnly: personalized ? false : featuredOnly })
  const [filters, setFilters] = useState<FiltersState>(initialFilters)
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null)
  const [columnCount, setColumnCount] = useState(getCatalogColumnCount)

  useEffect(() => {
    function handleResize() {
      setColumnCount(getCatalogColumnCount())
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  useEffect(() => {
    setFilters(initialFilters)
    setExpandedSlug(null)
  }, [featuredOnly, locale, personalized, standalone])

  const catalogVehicles = useMemo(() => {
    if (!personalized) {
      return vehiclesState.data
    }

    if (!hasVehicleRecommendationSignals) {
      return getDefaultHomeVehicles(vehiclesState.data)
    }

    return getPersonalizedVehicles(
      vehiclesState.data,
      vehicleInteractions,
      getVehicleRecommendationScore,
    )
  }, [
    getVehicleRecommendationScore,
    hasVehicleRecommendationSignals,
    personalized,
    vehicleInteractions,
    vehiclesState.data,
  ])

  const brandOptions = getBrandOptions(catalogVehicles.map((vehicle) => vehicle.brand))
  const carTypeOptions = getUniqueOptions(catalogVehicles.map((vehicle) => vehicle.carType))
  const transmissionOptions = getUniqueOptions(catalogVehicles.map((vehicle) => vehicle.transmission))
  const priceOptions = getPriceOptions(catalogVehicles, locale)

  const filteredVehicles = catalogVehicles.filter((vehicle) => {
    if (filters.brand && vehicle.brand !== filters.brand) {
      return false
    }

    if (filters.carType && vehicle.carType !== filters.carType) {
      return false
    }

    if (filters.transmission && vehicle.transmission !== filters.transmission) {
      return false
    }

    if (filters.price && String(vehicle.dailyPriceUsd) !== filters.price) {
      return false
    }

    return true
  })

  const HeadingTag = standalone ? "h1" : "h2"
  const vehicleRows: VehicleCard[][] = []

  for (let index = 0; index < filteredVehicles.length; index += columnCount) {
    vehicleRows.push(filteredVehicles.slice(index, index + columnCount))
  }

  return (
    <section
      id="cars"
      className={cx(
        "relative w-full",
        standalone ? "pb-24 pt-[150px] md:pb-[120px]" : "pb-24 pt-20 md:pb-[120px] md:pt-[95px]"
      )}
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center px-5 md:px-10">
        <div
          className={cx(
            "flex w-full flex-col items-center",
            standalone ? "gap-10 md:gap-20" : "gap-10 md:gap-[80px]"
          )}
        >
          <div className={cx("flex w-full flex-col items-center", standalone && "gap-10")}>
            <HeadingTag
              className={cx(
                "text-center font-medium tracking-[-0.03em] text-white",
                standalone
                  ? "text-[46px] leading-[1.15] md:text-[68px]"
                  : "text-[44px] leading-[0.98] tracking-[-0.05em] md:text-[72px]"
              )}
            >
              {standalone
                ? t("vehicles.catalogTitle")
                : personalized
                  ? t("vehicles.personalizedTitle")
                  : t("vehicles.chooseYourRide")}
            </HeadingTag>

            {standalone ? (
              <div className="grid w-full grid-cols-2 gap-[10px] md:flex md:flex-wrap md:justify-center">
                <VehicleFilterSelect
                  label={t("vehicles.filters.brand")}
                  resetLabel={t("vehicles.filters.allBrands")}
                  value={filters.brand}
                  options={brandOptions}
                  onChange={(brand) => setFilters((current) => ({ ...current, brand }))}
                />
                <VehicleFilterSelect
                  label={t("vehicles.filters.carType")}
                  resetLabel={t("vehicles.filters.allTypes")}
                  value={filters.carType}
                  options={carTypeOptions}
                  onChange={(carType) => setFilters((current) => ({ ...current, carType }))}
                />
                <VehicleFilterSelect
                  label={t("vehicles.filters.transmission")}
                  resetLabel={t("vehicles.filters.allTransmissions")}
                  value={filters.transmission}
                  options={transmissionOptions}
                  onChange={(transmission) =>
                    setFilters((current) => ({ ...current, transmission }))
                  }
                />
                <VehicleFilterSelect
                  label={t("vehicles.filters.price")}
                  resetLabel={t("vehicles.filters.allPrices")}
                  value={filters.price}
                  options={priceOptions}
                  onChange={(price) => setFilters((current) => ({ ...current, price }))}
                />
              </div>
            ) : null}
          </div>

          {vehiclesState.status === "loading" ? (
            <p className="text-center text-[18px] leading-[1.5] text-grey-50">
              {t("vehicles.loading")}
            </p>
          ) : null}

          {vehiclesState.status === "error" ? (
            <p className="text-center text-[18px] leading-[1.5] text-grey-50">
              {t("vehicles.loadError")}
            </p>
          ) : null}

          {vehiclesState.status === "success" && !filteredVehicles.length ? (
            <p className="text-center text-[18px] leading-[1.5] text-grey-50">
              {t("vehicles.noResults")}
            </p>
          ) : null}

          {vehiclesState.status === "success" && filteredVehicles.length ? (
            <div className="flex w-full max-w-[1440px] flex-col gap-[8px]">
              {vehicleRows.map((row) => {

                const expandedVehicle = row.find((vehicle) => vehicle.slug === expandedSlug) || null
                const expandedImage = expandedVehicle ? getRearVehicleImage(expandedVehicle) : null

                return (
                  <div key={row.map((vehicle) => vehicle._id).join("-")} className="flex flex-col gap-[8px]">
                    <div className="grid w-full grid-cols-1 gap-[8px] md:grid-cols-2 lg:grid-cols-3">
                      {row.map((vehicle) => (
                        <VehicleCardItem
                          key={vehicle._id}
                          vehicle={vehicle}
                          isExpanded={vehicle.slug === expandedSlug}
                          onToggle={() => setExpandedSlug((currentSlug) => currentSlug === vehicle.slug ? null : vehicle.slug)}
                        />
                      ))}
                    </div>

                    {expandedVehicle && expandedImage ? (
                      <VehicleExpandedCard
                        vehicle={expandedVehicle}
                        expandedImage={expandedImage}
                        onClose={() => setExpandedSlug(null)}
                      />
                    ) : null}
                  </div>
                )
              })}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
