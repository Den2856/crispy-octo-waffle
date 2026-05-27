import { ArrowRight, CalendarDays, Tag } from "lucide-react"
import { Link } from "react-router-dom"
import type { Locale } from "../../i18n"
import type { OfferPreview } from "../../types/offer"
import {
  formatOfferDiscount,
  formatOfferPeriod,
  getOfferBookingPath,
  getOfferScopeLabel,
  offerPageCopy,
} from "../../utils/platform-content"

type OfferCardProps = {
  offer: OfferPreview
  locale: Locale
}

export default function OfferCard({ offer, locale }: OfferCardProps) {
  const copy = offerPageCopy[locale]

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[30px] bg-dark text-white transition-colors duration-300 hover:bg-[#1c1c1c]">
      <Link to={`/offers/${offer.slug}`} className="block">
        <div className="relative h-[300px] overflow-hidden md:h-[360px]">
        <img
          src={offer.image}
          alt={offer.imageAlt}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(8, 8, 8, 0.12) 0%, rgba(8, 8, 8, 0.05) 36%, rgba(8, 8, 8, 0.82) 100%)",
          }}
        />

        <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[13px] font-medium leading-none text-ink">
          <Tag size={15} strokeWidth={1.9} />
          {offer.badge}
        </div>

        <span className="absolute right-5 top-5 rounded-full bg-black-50/70 px-3 py-2 text-[12px] font-medium leading-none text-white backdrop-blur">
          {offer.isEligible ? copy.activeLabel : copy.inactiveLabel}
        </span>

        <div className="absolute bottom-5 left-5 right-5">
          <p className="text-[54px] font-medium leading-none tracking-[-0.06em] text-white md:text-[64px]">
            {formatOfferDiscount(locale, offer.discountType, offer.discountValue)}
          </p>
        </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-6 p-5 md:p-6">
        <Link to={`/offers/${offer.slug}`} className="flex flex-col gap-3">
          <h3 className="text-[28px] font-medium leading-[1] tracking-[-0.05em] md:text-[34px]">
            {offer.title}
          </h3>
          <p className="text-[15px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-100 md:text-[16px]">
            {offer.excerpt}
          </p>
        </Link>

        <div className="mt-auto flex flex-col gap-5 border-t border-white/10 pt-5">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-[12px] font-medium leading-none text-grey-50">
              <CalendarDays size={13} strokeWidth={1.8} />
              {formatOfferPeriod(locale, offer, copy.noEndDate)}
            </span>
            <span className="rounded-full border border-white/10 px-3 py-2 text-[12px] font-medium leading-none text-grey-50">
              {copy.promoLabel}: {offer.promoCode}
            </span>
            <span className="rounded-full border border-white/10 px-3 py-2 text-[12px] font-medium leading-none text-grey-50">
              {getOfferScopeLabel(locale, offer.applyScope)}
            </span>
            {offer.minRentalDays > 1 ? (
              <span className="rounded-full border border-white/10 px-3 py-2 text-[12px] font-medium leading-none text-grey-50">
                {offer.minRentalDays}+ {locale === "ru" ? "дн." : "days"}
              </span>
            ) : null}
          </div>

          <p className="text-[12px] font-normal leading-[1.45] tracking-[-0.01em] text-grey-100">
            {offer.eligibilityReason}
          </p>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[14px] font-medium leading-none text-white">
              {copy.bookingLabel}
            </span>
            <Link
              to={getOfferBookingPath(offer.promoCode)}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:translate-x-1"
              aria-label={copy.bookingLabel}
            >
              <ArrowRight size={18} strokeWidth={1.8} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
