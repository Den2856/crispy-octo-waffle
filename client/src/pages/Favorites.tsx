import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import Footer from "../components/Footer"
import Header from "../components/Header"
import VehicleExpandedCard from "../components/ui/VehicleExpandedCard"
import VehicleCardItem from "../components/ui/VehicleCardItem"
import { useVehicleSelection } from "../context/VehicleSelection"
import { useI18n, type Locale } from "../i18n"
import { useVehicles } from "../hooks/useVehicles"
import type { VehicleCard, VehicleImage } from "../types/vehicle"

type FavoritesCopy = {
  title: string
  description: string
  loading: string
  loadError: string
  emptyTitle: string
  emptyDescription: string
  browseCars: string
  compareSelected: string
}

function getFavoriteVehicles(vehicles: VehicleCard[], favoriteSlugs: string[]) {
  return favoriteSlugs
    .map((slug) => vehicles.find((vehicle) => vehicle.slug === slug) || null)
    .filter((vehicle): vehicle is VehicleCard => Boolean(vehicle))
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

export default function Favorites() {

  const { locale, t } = useI18n()
  const copy = t<FavoritesCopy>("favorites")
  const vehiclesState = useVehicles(locale as Locale)
  const { favoriteSlugs } = useVehicleSelection()
  const [columnCount, setColumnCount] = useState(getCatalogColumnCount)
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null)
  const favoriteVehicles = getFavoriteVehicles(vehiclesState.data, favoriteSlugs)
  const vehicleRows: VehicleCard[][] = []

  for (let index = 0; index < favoriteVehicles.length; index += columnCount) {
    vehicleRows.push(favoriteVehicles.slice(index, index + columnCount))
  }

  useEffect(() => {
    function handleResize() {
      setColumnCount(getCatalogColumnCount())
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  return (
    <div className="relative min-h-screen bg-black-50">
      <div className="absolute inset-x-0 top-0 z-40">
        <Header />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 pb-24 pt-[150px] md:px-10 md:pb-[120px]">
        <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[760px]">
            <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-primary">
              Luxerra
            </p>
            <h1 className="mt-4 text-[48px] font-medium leading-[0.96] tracking-[-0.05em] text-white md:text-[76px]">
              {copy.title}
            </h1>
            <p className="mt-6 max-w-[620px] text-[17px] font-normal leading-[1.6] tracking-[-0.02em] text-grey-50">
              {copy.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/cars"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 px-5 text-[14px] font-semibold text-white transition-colors duration-200 hover:border-white/35"
            >
              {copy.browseCars}
            </Link>
          </div>
        </section>

        {vehiclesState.status === "loading" ? (
          <p className="text-[18px] leading-[1.5] text-grey-50">{copy.loading}</p>
        ) : null}

        {vehiclesState.status === "error" ? (
          <p className="text-[18px] leading-[1.5] text-grey-50">{copy.loadError}</p>
        ) : null}

        {vehiclesState.status === "success" && favoriteVehicles.length ? (
          <section className="flex w-full max-w-[1440px] flex-col gap-[8px]">
            {vehicleRows.map((row) => {
              
              const expandedVehicle = row.find((vehicle) => vehicle.slug === expandedSlug) || null
              const expandedImage = expandedVehicle ? getRearVehicleImage(expandedVehicle) : null

              return (
                <div key={row.map((vehicle) => vehicle._id).join("-")} className="flex flex-col gap-[8px]">
                  <div className="grid w-full grid-cols-1 gap-[8px] md:grid-cols-2 lg:grid-cols-3">
                    {row.map((vehicle) => (
                      <VehicleCardItem
                        key={vehicle.slug}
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
          </section>
        ) : null}

        {vehiclesState.status === "success" && !favoriteVehicles.length ? (
          <section className="rounded-[30px] bg-dark p-8 text-white md:p-10">
            <h2 className="max-w-[560px] text-[34px] font-medium leading-tight tracking-[-0.04em] md:text-[48px]">
              {copy.emptyTitle}
            </h2>
            <p className="mt-4 max-w-[520px] text-[16px] leading-[1.6] text-grey-100">
              {copy.emptyDescription}
            </p>
            <Link
              to="/cars"
              className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-white px-5 text-[14px] font-semibold text-dark transition-opacity duration-200 hover:opacity-85"
            >
              {copy.browseCars}
            </Link>
          </section>
        ) : null}
      </main>

      <Footer />
    </div>
  )
}
