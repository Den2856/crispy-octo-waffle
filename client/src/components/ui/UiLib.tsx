import { type ReactNode } from "react";
import { Link } from "react-router-dom"

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

export function StepWrap({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center justify-center size-11 p-[10px] bg-[#212121] rounded-[10px]">
      {children}
    </div>
  );
}

type VehicleHighlightsRowProps = {
  highlights: string[]
  className?: string
  itemClassName?: string
}

export function VehicleHighlightsRow({
  highlights,
  className = "",
  itemClassName = "",
}: VehicleHighlightsRowProps) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {highlights.map((highlight) => (
        <span
          key={highlight}
          className={`rounded-full bg-dark px-3 py-2 text-[12px] font-medium leading-none tracking-[-0.02em] text-white md:text-[13px] ${itemClassName}`}
        >
          {highlight}
        </span>
      ))}
    </div>
  )
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-dark px-4 py-2 text-white backdrop-blur-sm">
      <span className="text-base font-normal leading-[1.6] tracking-[-0.01em]">
        {children}
      </span>
    </div>
  )
}



type PillLinkButtonProps = {
  to: string
  label: string
  hoverLabel?: string
  variant?: "light" | "dark"
  className?: string
  onClick?: () => void;
}

export function PillLinkButton({ to, label, hoverLabel, variant = "light", className, onClick }: PillLinkButtonProps) {

  const nextLabel = hoverLabel || label

  return (
    <Link
      to={to}
      onClick={onClick}
      className={cx(
        "group inline-flex items-center justify-center rounded-full px-4 py-2",
        variant === "light" ? "bg-white" : "bg-dark",
        className
      )}
    >
      <span className="inline-flex h-[21px] overflow-hidden">
        <span className="flex flex-col items-center gap-3 transition-transform duration-300 group-hover:-translate-y-[33px]">
          <span
            className={cx(
              "text-[14px] font-normal",
              variant === "light" ? "text-dark" : "text-white"
            )}
          >
            {label}
          </span>
          <span
            className={cx(
              "text-[14px] font-normal",
              variant === "light" ? "text-ink" : "text-grey-50"
            )}
          >
            {nextLabel}
          </span>
        </span>
      </span>
    </Link>
  )
}
