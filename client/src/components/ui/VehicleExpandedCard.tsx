import { Link } from "react-router-dom"
import { ChevronRight, Info, X } from "lucide-react"
import { useI18n } from "../../i18n"
import type { VehicleCard, VehicleImage } from "../../types/vehicle"
import { formatVehicleDailyPriceLabel, getVehicleBadgeLabel, getVehicleModelDisplayName, } from "./VehicleCardItem"

type VehicleExpandedCardProps = {
  vehicle: VehicleCard
  expandedImage: VehicleImage
  onClose: () => void
}

export default function VehicleExpandedCard({ vehicle, expandedImage, onClose, }: VehicleExpandedCardProps) {

  const { locale, t } = useI18n()
  const model = getVehicleModelDisplayName(vehicle.name)
  const bookingPath = `/booking?vehicle=${encodeURIComponent(vehicle.slug)}`
  const unavailableWindowLabels = (vehicle.unavailableWindows || [])
    .slice(0, 3)
    .map((window) => {
      const start = new Date(window.startDate)
      const end = new Date(window.endDate)

      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return ""
      }

      const formatter = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
        day: "2-digit",
        month: "2-digit",
      })

      return `${formatter.format(start)} - ${formatter.format(end)}`
    })
    .filter(Boolean)

  return (
    <div className="relative grid w-full overflow-hidden bg-dark px-5 py-6 text-white sm:px-6 md:min-h-[314px] md:grid-cols-[176px_minmax(0,1fr)] lg:grid-cols-[184px_minmax(0,1fr)_242px]">
      <button
        type="button"
        onClick={onClose}
        className="absolute right-5 top-5 z-20 flex size-8 items-center justify-center text-white/80 transition-colors duration-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bmw sm:right-6 sm:top-6"
        aria-label={t("vehicles.closeExpanded")}
      >
        <X size={24} strokeWidth={1.8} />
      </button>

      <div className="relative z-10 flex min-h-[220px] flex-col md:min-h-[266px]">
        <div className="flex flex-wrap items-start gap-1">
          <span className="bg-white/10 px-1.5 py-1 text-[11px] font-medium leading-none text-grey-100">
            {getVehicleBadgeLabel(vehicle.carType)}
          </span>
        </div>

        <h3 className="mt-3 text-[34px] font-normal leading-none text-white md:text-[36px]">
          {model.title}
        </h3>


        <div className="mt-auto">
          {unavailableWindowLabels.length ? (
            <div className="mb-4 grid gap-1.5">
              <p className="text-[11px] font-semibold uppercase leading-none text-grey-100">
                {t("booking.unavailableDatesLabel")}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {unavailableWindowLabels.map((label) => (
                  <span
                    key={label}
                    className="rounded-full bg-primary/15 px-2.5 py-1 text-[11px] font-semibold leading-none text-primary"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <p className="text-[14px] font-normal leading-none text-grey-100">
            {vehicle.engineType || t("vehicles.electric")}
          </p>

          <div className="mt-2 flex items-center gap-1.5">
            <p className="text-[15px] font-bold leading-none text-white">
              {formatVehicleDailyPriceLabel(vehicle, locale)}
            </p>

            <Info
              size={14}
              strokeWidth={2.1}
              className="shrink-0 text-white"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="relative mt-6 min-h-[190px] overflow-hidden md:mt-0 md:min-h-[260px] md:px-5 lg:px-8">
        <img
          src={expandedImage.src}
          alt={expandedImage.alt}
          className="absolute inset-0 h-full w-full object-contain object-center"
        />

        {model.isMPerformance ? (
          <div
            className="size-10"
            aria-hidden="true"
          >
            <img
              src="/chevrons/bmw_m.png"
              alt=""
              className="h-full w-full object-contain"
            />
          </div>
        ) : model.isMercedes ? (
          <div
            className="size-10"
            aria-hidden="true"
          >
            <img
              src="/chevrons/mercedes_benz_amg.png"
              alt=""
              className="h-full w-full object-contain"
            />
          </div>
        ) : null}
      </div>

      <div className="relative z-10 mt-6 flex flex-col gap-2.5 md:col-span-2 md:pr-10 lg:col-span-1 lg:mt-10 lg:pr-8">
        <Link
          to={bookingPath}
          className="inline-flex h-12 items-center justify-center bg-bmw px-5 text-[15px] font-bold leading-none text-white transition-colors duration-300 hover:bg-[#2f7ff2]"
        >
          {t("vehicles.configureAndPrices")}
        </Link>

        <Link
          to={`/cars/${vehicle.slug}`}
          className="inline-flex h-12 items-center justify-center border border-white/75 px-5 text-[15px] font-bold leading-none text-white transition-colors duration-300 hover:bg-white hover:text-black-50"
        >
          {t("vehicles.viewDetails")}
        </Link>

        <Link
          to={bookingPath}
          className="inline-flex h-12 items-center justify-center border border-white/75 px-5 text-[15px] font-bold leading-none text-white transition-colors duration-300 hover:bg-white hover:text-black-50"
        >
          {t("vehicles.availableNow")}
        </Link>

        <Link
          to={bookingPath}
          className="inline-flex items-center justify-center gap-1 pt-1 text-[15px] font-bold leading-none text-white transition-colors duration-300 hover:text-bmw"
        >
          {t("vehicles.planTrip")}
          <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
