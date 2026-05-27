import { useEffect, useRef, useState } from "react"
import { Check, MoreVertical, Search, Settings2, ThumbsDown, ThumbsUp } from "lucide-react"
import type { VehicleCard } from "../../types/vehicle"

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

export type BookingCategoryOption = {
  value: string
  label: string
}

export type BookingVehicleOption = BookingCategoryOption & {
  imageSrc: string
  imageAlt: string
  detail: string
  priceLabel: string
}

type BookingSearchBarProps = {
  value: string
  selectLabel: string
  vehicleValue: string
  vehicleOptions: BookingVehicleOption[]
  emptyMessage?: string
  onVehicleChange: (value: string) => void
  categories: BookingCategoryOption[]
  activeCategory: string
  onCategoryChange: (value: string) => void
  disabled?: boolean
}

type BookingVehicleShowcaseProps = {
  vehicle: VehicleCard | null
  imageSrc: string
  imageAlt: string
  priceLabel: string
  rentalDaysLabel: string
  selectedAddonsCount: number
  animationKey?: number
  onLike?: () => void
  onDislike?: () => void
  unavailableDatesLabel?: string
  unavailableWindowLabels?: string[]
  metricLabels: {
    term: string
    rate: string
    services: string
  }
}

type BookingAssistantCardProps = {
  prompt: string
  inputLabel: string
  value: string
  placeholder: string
  onChange: (value: string) => void
}

export function BookingSearchBar({
  value,
  selectLabel,
  vehicleValue,
  vehicleOptions,
  emptyMessage,
  onVehicleChange,
  categories,
  activeCategory,
  onCategoryChange,
  disabled = false,
}: BookingSearchBarProps) {
  const [isVehicleMenuOpen, setIsVehicleMenuOpen] = useState(false)
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const activeVehicleOption = vehicleOptions.find((option) => option.value === vehicleValue)

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsVehicleMenuOpen(false)
        setIsCategoryMenuOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsVehicleMenuOpen(false)
        setIsCategoryMenuOpen(false)
      }
    }

    document.addEventListener("mousedown", handlePointerDown)
    window.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      window.removeEventListener("keydown", handleEscape)
    }
  }, [])

  return (
    <div className="w-full">
      <div ref={rootRef} className="relative flex gap-2">
        <button
          type="button"
          onClick={() => {
            if (disabled) return
            setIsVehicleMenuOpen((current) => !current)
            setIsCategoryMenuOpen(false)
          }}
          aria-expanded={isVehicleMenuOpen}
          disabled={disabled}
          className="relative flex h-12 min-w-0 flex-1 items-center gap-3 rounded-[18px] border border-white/10 bg-black-200 px-4 text-left text-[14px] font-medium text-white shadow-[0_14px_30px_rgba(0,0,0,0.22)] transition-colors duration-200 hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="sr-only">{selectLabel}</span>
          <Search size={17} className="shrink-0 text-grey-100" />
          {activeVehicleOption?.imageSrc ? (
            <img
              src={activeVehicleOption.imageSrc}
              alt=""
              aria-hidden="true"
              className="hidden h-8 w-14 shrink-0 object-contain sm:block"
            />
          ) : null}
          <span className="min-w-0 flex-1 truncate">{value}</span>
        </button>
        <button
          type="button"
          aria-label="Filters"
          aria-expanded={isCategoryMenuOpen}
          disabled={disabled}
          onClick={() => {
            if (disabled) return
            setIsCategoryMenuOpen((current) => !current)
            setIsVehicleMenuOpen(false)
          }}
          className={cx(
            "grid h-12 w-12 shrink-0 place-items-center rounded-[18px] border shadow-[0_14px_30px_rgba(0,0,0,0.22)] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60",
            isCategoryMenuOpen || activeCategory !== "all"
              ? "border-primary bg-primary text-black-50"
              : "border-white/10 bg-black-200 text-white hover:border-white/20",
          )}
        >
          <Settings2 size={17} />
        </button>

        {isVehicleMenuOpen ? (
          <div className="absolute left-0 right-[56px] top-[calc(100%+8px)] z-[80] max-h-[430px] overflow-y-auto rounded-[18px] border border-white/10 bg-black-50 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.4)] hide-scrollbar">
            {vehicleOptions.length ? vehicleOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onVehicleChange(option.value)
                  setIsVehicleMenuOpen(false)
                }}
                className={cx(
                  "flex w-full items-center gap-3 rounded-[18px] p-2.5 text-left transition-all duration-200",
                  option.value === vehicleValue
                    ? "bg-primary text-black-50 shadow-[0_12px_24px_rgba(0,0,0,0.22)]"
                    : "text-white hover:bg-black-200",
                )}
              >
                <span className="grid h-14 w-24 shrink-0 place-items-center rounded-[14px] bg-dark">
                  {option.imageSrc ? (
                    <img
                      src={option.imageSrc}
                      alt={option.imageAlt}
                      className="h-full w-full object-contain px-1"
                    />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold leading-tight">
                    {option.label}
                  </span>
                  <span
                    className={cx(
                      "mt-1 block truncate text-[12px] font-medium leading-tight",
                      option.value === vehicleValue ? "text-black-50/65" : "text-grey-100",
                    )}
                  >
                    {option.detail}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-2">
                  <span
                    className={cx(
                      "rounded-full px-3 py-1 text-[11px] font-semibold",
                      option.value === vehicleValue ? "bg-black-50 text-primary" : "bg-white/10 text-grey-50",
                    )}
                  >
                    {option.priceLabel}
                  </span>
                  {option.value === vehicleValue ? <Check size={15} /> : null}
                </span>
              </button>
            )) : (
              <p className="rounded-[16px] border border-white/10 bg-black-200 px-4 py-3 text-[13px] font-medium leading-[1.4] text-grey-50">
                {emptyMessage}
              </p>
            )}
          </div>
        ) : null}

        {isCategoryMenuOpen ? (
          <div className="absolute right-0 top-[calc(100%+8px)] z-[90] w-[260px] rounded-[18px] border border-white/10 bg-black-50 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.4)]">
            {categories.map((category) => (
              <button
                key={category.value}
                type="button"
                aria-pressed={activeCategory === category.value}
                onClick={() => {
                  onCategoryChange(category.value)
                  setIsCategoryMenuOpen(false)
                }}
                className={cx(
                  "flex w-full items-center justify-between gap-3 rounded-[14px] px-3 py-3 text-left text-[14px] font-medium transition-colors duration-200",
                  activeCategory === category.value
                    ? "bg-primary text-black-50"
                    : "text-grey-50 hover:bg-black-200 hover:text-white",
                )}
              >
                <span className="truncate">{category.label}</span>
                {activeCategory === category.value ? <Check size={15} /> : null}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function BookingVehicleShowcase({
  vehicle,
  imageSrc,
  imageAlt,
  priceLabel,
  rentalDaysLabel,
  selectedAddonsCount,
  animationKey = 0,
  onLike,
  onDislike,
  unavailableDatesLabel,
  unavailableWindowLabels = [],
  metricLabels,
}: BookingVehicleShowcaseProps) {
  const vehicleMotionKey = `${vehicle?.slug || "vehicle"}-${animationKey}`

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-dark px-5 pb-5 pt-6 shadow-[0_24px_60px_rgba(0,0,0,0.32)] sm:px-7">
      <div key={`${vehicleMotionKey}-title`} className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-[25px] font-semibold leading-none tracking-[-0.04em] text-white">
            {vehicle?.name || "Luxerra"}
          </h2>
          <p className="mt-2 text-[14px] font-normal leading-none tracking-[-0.01em] text-grey-100">
            {vehicle?.carType || "Premium vehicle"}
          </p>
          {unavailableWindowLabels.length ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/10 bg-black-200 px-3 py-1 text-[11px] font-semibold leading-none text-grey-50">
                {unavailableDatesLabel}
              </span>
              {unavailableWindowLabels.map((label) => (
                <span
                  key={label}
                  className="rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold leading-none text-primary"
                >
                  {label}
                </span>
              ))}
            </div>
          ) : null}
        </div>
        <button
          type="button"
          aria-label="More"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-[17px] border border-white/10 bg-black-200 text-white transition-colors duration-200 hover:border-white/25"
        >
          <MoreVertical size={18} />
        </button>
      </div>

      <div className="relative mt-3 h-[240px] sm:h-[320px]">
        <img
          key={vehicleMotionKey}
          src={imageSrc}
          alt={imageAlt}
          className="booking-car-swap absolute inset-0 h-full w-full object-contain"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Like"
            onClick={onLike}
            className="grid h-12 w-12 place-items-center rounded-[15px] bg-primary text-black-50 transition-transform duration-200 hover:-translate-y-px"
          >
            <ThumbsUp size={17} />
          </button>
          <button
            type="button"
            aria-label="Dislike"
            onClick={onDislike}
            className="grid h-12 w-12 place-items-center rounded-[15px] border border-white/10 bg-black-200 text-grey-50 transition-colors duration-200 hover:border-white/25 hover:text-white"
          >
            <ThumbsDown size={17} />
          </button>
        </div>

        <div className="flex flex-wrap items-end justify-end gap-5 text-white">
          <ShowcaseMetric label={metricLabels.term} value={rentalDaysLabel} />
          <ShowcaseMetric label={metricLabels.rate} value={priceLabel} />
          <ShowcaseMetric label={metricLabels.services} value={String(selectedAddonsCount)} />
        </div>
      </div>
    </section>
  )
}

function ShowcaseMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-right">
      <p className="text-[10px] font-semibold uppercase tracking-[-0.01em] text-grey-100">
        {label}
      </p>
      <p className="mt-1 text-[21px] font-semibold leading-none tracking-[-0.04em] text-white">
        {value}
      </p>
    </div>
  )
}

export function BookingAssistantCard({
  prompt,
  inputLabel,
  value,
  placeholder,
  onChange,
}: BookingAssistantCardProps) {
  return (
    <section className="rounded-[26px] border border-white/10 bg-dark p-5 shadow-[0_22px_55px_rgba(0,0,0,0.28)]">
      <p className="mb-4 text-[15px] font-medium tracking-[-0.02em] text-white">{prompt}</p>
      <label className="grid gap-2">
        <span className="sr-only">{inputLabel}</span>
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="name"
          required
          className="h-12 min-w-0 rounded-[16px] border border-white/10 bg-black-200 px-5 text-[14px] font-medium tracking-[-0.01em] text-white outline-none transition-colors duration-200 placeholder:text-grey-100 focus:border-primary/55"
        />
      </label>
    </section>
  )
}
