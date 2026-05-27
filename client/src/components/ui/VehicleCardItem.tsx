import { Columns2, Heart, Info } from "lucide-react"
import { Link } from "react-router-dom"
import { useVehicleSelection } from "../../context/VehicleSelection"
import { useI18n } from "../../i18n"
import type { VehicleCard } from "../../types/vehicle"
import { formatFromCurrencyAmount } from "../../utils/currency"

type VehicleCardItemProps = {
  vehicle: VehicleCard
  isExpanded?: boolean
  onToggle?: () => void
  to?: string
}

export function getVehicleModelDisplayName(name: string) {
  const cleanName = name.replace(/^BMW\s+/i, "").trim();
  const compactMatch = cleanName.match(/^(iX\d?|i\d)\b/i);
  const isMPerformance = /\bM\d{2}\b/i.test(cleanName);
  const isMercedes = /\bMercedes[-\s]?Benz\b/i.test(cleanName);

  let subtitle = "";
  if (isMPerformance) {
    subtitle = "M Performance";
  } else if (isMercedes) {
    subtitle = "Mercedes Amg";
  }

  const title = compactMatch ? compactMatch[1] : cleanName;

  return {
    title,
    subtitle,
    isMPerformance,
    isMercedes,
  };
}

export function getVehicleBadgeLabel(value: string) {
  return value.toLowerCase() === "suv" || value.toLowerCase() === "внедорожник"
    ? value.toLowerCase()
    : value
}

export function formatVehicleCardPriceLabel(value: string) {
  if (!value) {
    return value
  }

  return value[0].toUpperCase() + value.slice(1)
}

export function formatVehicleDailyPriceLabel(vehicle: VehicleCard, locale: "ru" | "en") {
  return formatVehicleCardPriceLabel(
    formatFromCurrencyAmount(
      vehicle.dailyPriceUsd,
      locale,
      locale === "ru" ? "цена по запросу" : "price on request",
    ),
  )
}

export default function VehicleCardItem({
  vehicle,
  isExpanded = false,
  onToggle,
  to,
}: VehicleCardItemProps) {
  const { locale, t } = useI18n()
  const {
    isCompared,
    isFavorite,
    toggleCompare,
    toggleFavorite,
  } = useVehicleSelection()
  const model = getVehicleModelDisplayName(vehicle.name)
  const isVehicleFavorite = isFavorite(vehicle.slug)
  const isVehicleCompared = isCompared(vehicle.slug)
  const className = `group relative block w-full overflow-hidden bg-dark text-left text-white outline-none transition-colors duration-300 hover:bg-[#151515] ${
    isExpanded ? "ring-1 ring-white" : ""
  }`
  const interactiveClassName = "relative block min-h-[330px] w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bmw sm:min-h-[360px] lg:min-h-[390px]"
  const imageClassName = "object-contain transition-transform duration-700 group-hover:scale-[1.035]"

  const isElectric = vehicle.engineType.toLowerCase().includes("electric") || vehicle.engineType.toLowerCase().includes("электрический")

  function handleFavoriteClick() {
    toggleFavorite(vehicle.slug)
  }

  function handleCompareClick() {
    toggleCompare(vehicle.slug)
  }

  const actions = (
    <div className="absolute right-5 top-5 z-30 flex gap-2">
      <button
        type="button"
        onClick={handleFavoriteClick}
        aria-pressed={isVehicleFavorite}
        aria-label={isVehicleFavorite ? t("vehicles.removeFromFavorites") : t("vehicles.addToFavorites")}
        className={`grid size-9 place-items-center rounded-full border transition-colors duration-200 ${
          isVehicleFavorite
            ? "border-primary bg-primary text-black-50"
            : "border-white/15 bg-black-50/75 text-white backdrop-blur hover:border-white/35"
        }`}
      >
        <Heart size={16} fill={isVehicleFavorite ? "currentColor" : "none"} strokeWidth={2} />
      </button>
      <button
        type="button"
        onClick={handleCompareClick}
        aria-pressed={isVehicleCompared}
        aria-label={isVehicleCompared ? t("vehicles.removeFromCompare") : t("vehicles.addToCompare")}
        className={`grid size-9 place-items-center rounded-full border transition-colors duration-200 ${
          isVehicleCompared
            ? "border-bmw bg-bmw text-white"
            : "border-white/15 bg-black-50/75 text-white backdrop-blur hover:border-white/35"
        }`}
      >
        <Columns2 size={16} strokeWidth={2} />
      </button>
    </div>
  )

  const content = (
    <>
      <div className="absolute left-6 top-6 z-10 flex flex-wrap items-start gap-1">
        <span className="bg-white/10 px-1.5 py-1 text-[11px] font-medium leading-none text-grey-100">
          {getVehicleBadgeLabel(vehicle.carType)}
        </span>
        <span className="bg-white/25 px-1.5 py-1 text-[11px] font-semibold leading-none text-white">
          {t("vehicles.newLabel")}
        </span>
      </div>

      <div className="absolute left-6 right-6 top-[56px] z-10">
        <h3 className="text-[29px] font-normal leading-none text-white md:text-[31px]">
          {model.title}
        </h3>
        {model.subtitle ? (
          <p className="mt-3 text-[14px] font-normal leading-none text-white">
            {model.subtitle}
          </p>
        ) : null}
      </div>

      <img
        src={vehicle.image}
        alt={vehicle.imageAlt}
        className={imageClassName}
      />

      {model.isMPerformance ? (
        <div className="absolute bottom-[54px] right-6 size-10" aria-hidden="true">
          <img src="/chevrons/bmw_m.png" alt="" className="h-full w-full object-contain" />
        </div>
      ) : model.isMercedes ? (
        <div className="absolute bottom-[54px] right-6 size-10" aria-hidden="true">
          <img src="/chevrons/mercedes_benz_amg.png" alt="" className="h-full w-full object-contain" />
        </div>
      ) : null}

      <div className="absolute bottom-[28px] left-6 right-6 z-10">
        <p className={`text-[14px] font-normal leading-none ${isElectric ? 'text-bmw' : 'text-primary'}`}>
          {vehicle.engineType}
        </p>
        <div className="mt-2 flex items-center gap-1.5">
          <p className="text-[15px] font-bold leading-none text-white">
            {formatVehicleDailyPriceLabel(vehicle, locale)}
          </p>
          <Info size={14} strokeWidth={2.1} className="shrink-0 text-white" aria-hidden="true" />
        </div>
      </div>
    </>
  )

  if (!onToggle) {
    return (
      <article className={className}>
        <Link
          to={to || `/cars/${vehicle.slug}`}
          className={interactiveClassName}
          aria-label={vehicle.name}
        >
          <button
            type="button"
            className={interactiveClassName}
          >
            {content}
          </button>
        </Link>
        {actions}
      </article>
    )
  }

  return (
    <article className={className}>
      <button
        type="button"
        onClick={onToggle}
        className={interactiveClassName}
        aria-label={vehicle.name}
        aria-expanded={isExpanded}
      >
        {content}
      </button>
      {actions}
    </article>
  )
}
