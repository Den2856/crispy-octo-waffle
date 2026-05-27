import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  Car,
  Clock3,
  Plane,
  Sparkles,
  UserRound,
} from "lucide-react"
import type { ComponentType } from "react"
import { Link } from "react-router-dom"
import type { Locale } from "../../i18n"
import type { PlatformServicePreview } from "../../types/platform-service"
import {
  formatUsd,
  getServiceCategoryLabel,
  getServiceBookingPath,
  servicePageCopy,
} from "../../utils/platform-content"

type CardIcon = ComponentType<{
  size?: number
  strokeWidth?: number
  className?: string
}>

type ServiceCardProps = {
  service: PlatformServicePreview
  locale: Locale
}

function getIcon(iconKey: string): CardIcon {
  if (iconKey === "car") {
    return Car
  }

  if (iconKey === "user-round") {
    return UserRound
  }

  if (iconKey === "plane") {
    return Plane
  }

  if (iconKey === "calendar-heart") {
    return CalendarDays
  }

  if (iconKey === "briefcase") {
    return Briefcase
  }

  return Sparkles
}

export default function ServiceCard({ service, locale }: ServiceCardProps) {
  const copy = servicePageCopy[locale]
  const Icon = getIcon(service.iconKey)
  const price = formatUsd(locale, service.priceFromUsd, copy.requestPrice)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[30px] bg-dark text-white transition-colors duration-300 hover:bg-[#1c1c1c]">
      <Link to={`/services/${service.slug}`} className="block">
        <div className="relative h-[320px] overflow-hidden md:h-[380px]">
        <img
          src={service.image}
          alt={service.imageAlt}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(8, 8, 8, 0.18) 0%, rgba(8, 8, 8, 0.08) 35%, rgba(8, 8, 8, 0.76) 100%)",
          }}
        />

        <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-black-50/70 px-3 py-2 text-[13px] font-medium leading-none text-white backdrop-blur">
          <Icon size={16} strokeWidth={1.8} />
          {getServiceCategoryLabel(locale, service.category)}
        </div>

        {service.isFeatured ? (
          <span className="absolute right-5 top-5 rounded-full bg-white px-3 py-2 text-[12px] font-medium leading-none text-ink">
            {copy.featuredLabel}
          </span>
        ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-6 p-5 md:p-6">
        <Link to={`/services/${service.slug}`} className="flex flex-col gap-3">
          <h3 className="text-[28px] font-medium leading-[1] tracking-[-0.05em] md:text-[34px]">
            {service.title}
          </h3>
          <p className="text-[15px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-100 md:text-[16px]">
            {service.excerpt}
          </p>
        </Link>

        <div className="flex flex-wrap gap-2">
          {service.benefits.slice(0, 2).map((benefit) => (
            <span
              key={benefit}
              className="rounded-full border border-white/10 px-3 py-2 text-[12px] font-medium leading-none text-grey-50"
            >
              {benefit}
            </span>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid grid-cols-2 gap-5">
            <div className="flex flex-col gap-1">
              <span className="text-[12px] font-normal leading-none text-grey-100">
                {copy.pricePrefix}
              </span>
              <span className="text-[18px] font-medium leading-none text-white">
                {price}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1 text-[12px] font-normal leading-none text-grey-100">
                <Clock3 size={13} strokeWidth={1.8} />
                {copy.leadTimeLabel}
              </span>
              <span className="text-[18px] font-medium leading-none text-white">
                {service.leadTimeHours} {copy.leadTimeUnit}
              </span>
            </div>
          </div>

          <Link
            to={getServiceBookingPath(service.slug)}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:translate-x-1"
            aria-label={copy.bookingLabel}
          >
            <ArrowRight size={18} strokeWidth={1.8} />
          </Link>
        </div>
      </div>
    </article>
  )
}
