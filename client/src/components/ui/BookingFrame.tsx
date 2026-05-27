import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowLeft, MapPin } from "lucide-react"
import { useNavigate } from "react-router-dom"


function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

type BookingFrameProps = {
  children: ReactNode
}

type BookingTopDockProps = {
  locationLabel: string
  locationValue?: string
  locationOptions?: BookingLocationDockOption[]
  activeModeLabel: string
  userName?: string
  userEmail?: string
  onLocationChange?: (value: string) => void
  onLogout?: () => void
}

type BookingLocationDockOption = {
  value: string
  label: string
  description: string
  meta: string
}

type BookingHeroTitleProps = {
  title: string
  strong: string
  description: string
}

export function BookingTopDock({
  locationLabel,
  locationValue = "",
  locationOptions = [],
  onLocationChange,
}: BookingTopDockProps) {
  const [isLocationOpen, setIsLocationOpen] = useState(false)
  const locationRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!locationRef.current?.contains(event.target as Node)) {
        setIsLocationOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsLocationOpen(false)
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
    <div className="mx-auto flex w-full max-w-[640px] items-center justify-between gap-2 rounded-[26px] border border-white/10 bg-dark p-2 shadow-[0_24px_60px_rgba(0,0,0,0.36)]">
      <BookingSegmentedNav />

      <div ref={locationRef} className="relative hidden min-w-0 flex-1 sm:block">
        <button
          type="button"
          onClick={() => locationOptions.length && setIsLocationOpen((current) => !current)}
          aria-expanded={isLocationOpen}
          className="flex h-11 w-full min-w-0 items-center gap-2 rounded-[17px] border border-white/10 bg-black-200 px-5 text-left text-[14px] font-medium text-white transition-transform duration-200 hover:-translate-y-px hover:border-white/20"
        >
          <MapPin size={15} className="shrink-0" />
          <span className="truncate">{locationLabel}</span>
        </button>

        {isLocationOpen ? (
          <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[80] max-h-[300px] overflow-y-auto rounded-[22px] border border-white/10 bg-black-50 p-2 shadow-[0_22px_45px_rgba(0,0,0,0.38)] hide-scrollbar">
            {locationOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onLocationChange?.(option.value)
                  setIsLocationOpen(false)
                }}
                className={cx(
                  "flex w-full items-start justify-between gap-3 rounded-[16px] p-3 text-left transition-colors duration-200",
                  option.value === locationValue
                    ? "bg-primary text-black-50"
                    : "text-white hover:bg-black-200",
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold leading-tight">
                    {option.label}
                  </span>
                  <span
                    className={cx(
                      "mt-1 block truncate text-[11px] font-medium leading-tight",
                      option.value === locationValue ? "text-black-50/65" : "text-grey-100",
                    )}
                  >
                    {option.description}
                  </span>
                </span>
                <span
                  className={cx(
                    "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold",
                    option.value === locationValue ? "bg-black-50 text-primary" : "bg-white/10 text-grey-50",
                  )}
                >
                  {option.meta}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function BookingSegmentedNav() {
  
  const navigate = useNavigate()

  return (
    <div className="flex items-center gap-1">
      <button onClick={() => navigate(-1)} className="inline-flex h-11 items-center rounded-[17px] bg-primary px-5 text-[14px] font-medium text-black-50">
        <ArrowLeft size={15} />
      </button>
    </div>
  )
}

export function BookingHeroTitle({ title, strong, description }: BookingHeroTitleProps) {
  return (
    <div>
      <h1 className="text-[34px] font-medium leading-[0.95] tracking-[-0.05em] text-white sm:text-[42px]">
        {title}
        <br />
        <span className="font-semibold">{strong}</span>
      </h1>
      <p className="mt-4 max-w-[460px] text-[15px] font-normal leading-[1.55] tracking-[-0.01em] text-grey-100">
        {description}
      </p>
    </div>
  )
}

export function BookingFrame({ children }: BookingFrameProps) {
  return (
    <div className="min-h-screen bg-black-50 text-white">
      <div className="mx-auto min-h-screen w-full max-w-[1440px]">
        <div className="min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </div>
    </div>
  )
}
