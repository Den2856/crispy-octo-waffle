import { useEffect, useRef, useState } from "react"
import { CalendarDays, ChevronDown } from "lucide-react"

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

export type VehicleFilterOption = {
  value: string
  label: string
  iconSrc?: string
  iconAlt?: string
}

type VehicleFilterSelectProps = {
  label: string
  value: string
  options?: VehicleFilterOption[]
  resetLabel?: string
  onChange: (nextValue: string) => void
  fieldLabel?: string
  variant?: "select" | "date"
  appearance?: "filter" | "field"
  disabled?: boolean
  required?: boolean
  min?: string
  max?: string
  displayValue?: string
  className?: string
  buttonClassName?: string
  dropdownClassName?: string
}

export default function VehicleFilterSelect({
  label,
  value,
  options = [],
  resetLabel,
  onChange,
  fieldLabel,
  variant = "select",
  appearance = "filter",
  disabled = false,
  required = false,
  min,
  max,
  displayValue,
  className = "",
  buttonClassName = "",
  dropdownClassName = "",
}: VehicleFilterSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const dateInputRef = useRef<HTMLInputElement | null>(null)
  const activeOption = options.find((option) => option.value === value)
  const isDateVariant = variant === "date"

  function renderOptionContent(option: VehicleFilterOption) {
    return (
      <span className="flex min-w-0 items-center gap-2.5">
        {option.iconSrc ? (
          <img
            src={option.iconSrc}
            alt={option.iconAlt || ""}
            aria-hidden={option.iconAlt ? undefined : "true"}
            className="h-4 w-4 shrink-0 object-contain"
          />
        ) : null}
        <span className="truncate">{option.label}</span>
      </span>
    )
  }

  useEffect(() => {
    if (isDateVariant) {
      return
    }

    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handlePointerDown)
    window.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      window.removeEventListener("keydown", handleEscape)
    }
  }, [isDateVariant])

  const buttonBaseClassName =
    appearance === "field"
      ? "relative flex h-[58px] w-full items-center justify-between gap-3 rounded-[18px] border border-white/10 bg-black-200 px-[18px] text-left text-[16px] font-normal leading-[1.5] tracking-[-0.01em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] outline-none transition-colors duration-200"
      : "flex w-full items-center justify-between gap-3 rounded-full border border-transparent bg-dark px-5 py-[15px] text-left text-[15px] font-normal leading-[1.3] tracking-[-0.01em] text-white transition-colors duration-200 md:min-w-[121px]"

  const dropdownBaseClassName =
    appearance === "field"
      ? "absolute left-0 right-0 top-[calc(100%+8px)] z-[70] max-h-[250px] overflow-x-hidden overflow-y-auto rounded-[22px] border border-white/10 bg-black-50 p-2 pr-1 shadow-[0_16px_40px_rgba(0,0,0,0.28)] [scrollbar-color:#8f6d35_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[2px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-[#8f6d35] [&::-webkit-scrollbar-thumb]:bg-clip-padding hover:[&::-webkit-scrollbar-thumb]:bg-[#d5b777]"
      : "absolute left-0 right-0 top-[calc(100%+8px)] z-[70] max-h-[320px] overflow-x-hidden overflow-y-auto rounded-[22px] border border-black-200 bg-black-50 p-2 pr-1 shadow-[0_16px_40px_rgba(0,0,0,0.28)] [scrollbar-color:#8f6d35_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[2px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-[#8f6d35] [&::-webkit-scrollbar-thumb]:bg-clip-padding hover:[&::-webkit-scrollbar-thumb]:bg-[#d5b777] md:right-auto md:min-w-[220px]"

  const optionBaseClassName =
    appearance === "field"
      ? "flex w-full items-center rounded-[16px] px-4 py-3 text-left text-[15px] font-normal leading-[1.4] tracking-[-0.01em] transition-colors duration-200"
      : "flex w-full items-center rounded-[16px] px-4 py-3 text-left text-[15px] font-normal leading-[1.3] tracking-[-0.01em] transition-colors duration-200"

  const rootClassName = cx(
    "relative w-full",
    appearance === "filter" && "md:w-auto",
    className,
  )

  function handleDateTrigger() {
    if (disabled) {
      return
    }

    const input = dateInputRef.current

    if (!input) {
      return
    }

    if (typeof input.showPicker === "function") {
      input.showPicker()
      return
    }

    input.focus()
    input.click()
  }

  const content = isDateVariant ? (
    <div className={rootClassName}>
      <button
        type="button"
        onClick={handleDateTrigger}
        className={cx(
          buttonBaseClassName,
          appearance === "field" && !disabled && "focus-within:border-[#d8c08d]/55",
          appearance === "filter" && !disabled && "hover:bg-black-200",
          "disabled:cursor-not-allowed disabled:opacity-60",
          buttonClassName,
        )}
        disabled={disabled}
      >
        <span className="truncate">{displayValue || label}</span>
        <CalendarDays size={16} className="shrink-0 text-grey-100" />
        <input
          ref={dateInputRef}
          type="date"
          value={value}
          min={min}
          max={max}
          disabled={disabled}
          required={required}
          onChange={(event) => onChange(event.target.value)}
          className="pointer-events-none absolute left-0 top-0 h-px w-px overflow-hidden opacity-0"
          aria-label={fieldLabel || label}
          tabIndex={-1}
        />
      </button>
    </div>
  ) : (
    <div ref={rootRef} className={rootClassName}>
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
        disabled={disabled}
        className={cx(
          buttonBaseClassName,
          appearance === "field" && !disabled && "hover:border-white/20",
          appearance === "filter" && !disabled && "hover:bg-black-200",
          "disabled:cursor-not-allowed disabled:opacity-60",
          buttonClassName,
        )}
      >
        {displayValue || !activeOption ? (
          <span className="truncate">{displayValue || label}</span>
        ) : (
          renderOptionContent(activeOption)
        )}
        <ChevronDown
          size={16}
          className={cx(
            "shrink-0 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen ? (
        <div className={cx(dropdownBaseClassName, dropdownClassName)}>
          {resetLabel ? (
            <button
              type="button"
              onClick={() => {
                onChange("")
                setIsOpen(false)
              }}
              className={cx(
                optionBaseClassName,
                value ? "text-grey-50 hover:bg-black-200 hover:text-white" : "bg-dark text-white",
              )}
            >
              {resetLabel}
            </button>
          ) : null}

          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value)
                setIsOpen(false)
              }}
              className={cx(
                resetLabel && "mt-1",
                !resetLabel && option.value !== options[0]?.value && "mt-1",
                optionBaseClassName,
                option.value === value
                  ? "bg-dark text-white"
                  : "text-grey-50 hover:bg-black-200 hover:text-white",
              )}
            >
              {renderOptionContent(option)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )

  if (!fieldLabel) {
    return content
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <span className="text-[14px] font-normal leading-[1.2] tracking-[-0.01em] text-grey-100">
        {fieldLabel}
      </span>
      {content}
    </div>
  )
}
 
