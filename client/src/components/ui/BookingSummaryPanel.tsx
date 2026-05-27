import type { CSSProperties, ReactNode } from "react"
import { Edit3, Send } from "lucide-react"

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

export type BookingSummarySection = {
  id: string
  icon: ReactNode
  eyebrow: string
  title: string
  description?: string
  chips?: string[]
  content?: ReactNode
}

export type BookingPriceLine = {
  label: string
  value: string
  muted?: boolean
}

type BookingSummaryPanelProps = {
  title: string
  sections: BookingSummarySection[]
  priceLines: BookingPriceLine[]
  totalLabel: string
  totalValue: string
  progressLabel: string
  progressPercent: number
  progressValue: string
  isSubmitting: boolean
  disabled: boolean
  style?: CSSProperties
  children?: ReactNode
}

export function BookingSummaryPanel({
  title,
  sections,
  priceLines,
  totalLabel,
  totalValue,
  progressLabel,
  progressPercent,
  progressValue,
  isSubmitting,
  disabled,
  style,
  children,
}: BookingSummaryPanelProps) {
  const filledProgressSegments = Math.round((Math.min(100, Math.max(0, progressPercent)) / 100) * 24)

  return (
    <aside
      style={style}
      className="relative flex h-full min-h-0 flex-col self-stretch overflow-hidden rounded-[28px] border border-white/10 bg-dark px-4 pb-4 pt-6 text-white shadow-[0_24px_60px_rgba(0,0,0,0.34)] lg:sticky lg:top-6"
    >
      <div className="mx-auto mb-3 grid h-4 w-8 shrink-0 grid-cols-4 gap-1 opacity-25">
        {Array.from({ length: 8 }).map((_, index) => (
          <span key={index} className="h-1 w-1 rounded-full bg-white" />
        ))}
      </div>

      <div className="mb-3 flex shrink-0 items-start justify-between gap-4">
        <h2 className="text-[24px] font-semibold leading-none tracking-[-0.04em] text-white">
          {title}
        </h2>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1 hide-scrollbar">
        <div className="relative space-y-3">
          {sections.map((section) => (
            <SummarySectionCard key={section.id} section={section} />
          ))}
        </div>

        <div className="mt-3 rounded-[20px] border border-white/10 bg-black-200 p-3">
          <div className="grid gap-2">
            {priceLines.map((line) => (
              <div
                key={line.label}
                className={cx(
                  "flex items-center justify-between gap-4 text-[13px] font-medium tracking-[-0.01em]",
                  line.muted ? "text-grey-100/55" : "text-grey-50",
                )}
              >
                <span>{line.label}</span>
                <span className="text-right">{line.value}</span>
              </div>
            ))}
          </div>
          <div className="my-3 h-px bg-white/10" />
          <div className="flex items-center justify-between gap-4">
            <span className="text-[13px] font-semibold text-grey-100">{totalLabel}</span>
            <span className="text-[24px] font-semibold leading-none tracking-[-0.05em] text-white">
              {totalValue}
            </span>
          </div>
        </div>

        {children ? <div className="mt-3">{children}</div> : null}
      </div>

      <div className="mt-3 shrink-0 rounded-[20px] border border-white/10 bg-[linear-gradient(135deg,#1A1A1A_0%,#2a2a2a_100%)] p-3 text-white shadow-[0_18px_35px_rgba(0,0,0,0.28)]">
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={disabled}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-[15px] bg-primary text-black-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-r-transparent" />
            ) : (
              <Send size={16} fill="currentColor" />
            )}
          </button>
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center justify-between gap-3 text-[12px] font-semibold">
              <span className="truncate">{progressLabel}</span>
              <span>{progressValue}</span>
            </div>
            <div className="flex w-full gap-[4px]">
              {Array.from({ length: 24 }).map((_, index) => (
                <span
                  key={index}
                  className={cx(
                    "h-3 flex-1 rounded-[2px]", // Добавили flex-1 вместо работы через grid-cols
                    index < filledProgressSegments ? "bg-primary" : "bg-white/12",
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

function SummarySectionCard({ section }: { section: BookingSummarySection }) {
  return (
    <section className="relative">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-14 max-w-[72%] min-w-0 items-center gap-2 rounded-t-[22px] rounded-br-[0px] bg-black-200 px-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-black-50 text-primary shadow-[0_8px_18px_rgba(0,0,0,0.18)]">
            {section.icon}
          </span>
          <span className="truncate text-[11px] font-semibold leading-none tracking-[-0.01em] text-grey-100">
            {section.eyebrow}
          </span>
        </div>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[18px] border border-white/10 bg-black-200 text-white">
          <Edit3 size={15} />
        </span>
      </div>

      <div className="-mt-1 rounded-[24px] rounded-tl-none bg-black-200 p-3 pt-5">
        <h3 className="text-[16px] font-semibold leading-[1.2] tracking-[-0.03em] text-white">
          {section.title}
        </h3>
        {section.description ? (
          <p className="mt-1 text-[13px] font-medium leading-[1.35] tracking-[-0.01em] text-grey-100">
            {section.description}
          </p>
        ) : null}

        {section.chips?.length ? (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {section.chips.map((chip) => (
              <span
                key={chip}
                className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold leading-none tracking-[-0.01em] text-grey-50"
              >
                {chip}
              </span>
            ))}
          </div>
        ) : null}

        {section.content ? <div className="mt-3">{section.content}</div> : null}
      </div>
    </section>
  )
}
