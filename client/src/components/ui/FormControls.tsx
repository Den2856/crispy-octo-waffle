import {
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react"

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

type FieldShellProps = {
  label: string
  children: ReactNode
  className?: string
}

function FieldShell({ label, children, className = "" }: FieldShellProps) {
  return (
    <label className={cx("flex w-full flex-col gap-3", className)}>
      <span className="text-[14px] font-normal leading-[1.2] tracking-[-0.01em] text-grey-100">
        {label}
      </span>
      {children}
    </label>
  )
}

type FormInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  className?: string
  inputClassName?: string
}

export function FormInput({
  label,
  className = "",
  inputClassName = "",
  ...props
}: FormInputProps) {
  return (
    <FieldShell label={label} className={className}>
      <input
        {...props}
        className={cx(
          "h-[58px] w-full rounded-[18px] border border-white/10 bg-black-200 px-[18px] text-[16px] font-normal leading-[1.5] tracking-[-0.01em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] outline-none transition-colors duration-200 placeholder:text-grey-100 focus:border-primary",
          inputClassName,
        )}
      />
    </FieldShell>
  )
}

type SelectOption = {
  label: string
  value: string
}

type FormSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  label: string
  options: SelectOption[]
  className?: string
  selectClassName?: string
}

export function FormSelect({
  label,
  options,
  className = "",
  selectClassName = "",
  ...props
}: FormSelectProps) {
  return (
    <FieldShell label={label} className={className}>
      <div className="relative">
        <select
          {...props}
          className={cx(
            "h-[58px] w-full appearance-none rounded-[18px] border border-white/10 bg-black-200 px-[18px] pr-12 text-[16px] font-normal leading-[1.5] tracking-[-0.01em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] outline-none transition-colors duration-200 focus:border-primary",
            selectClassName,
          )}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <span className="pointer-events-none absolute inset-y-0 right-5 flex items-center text-grey-100">
          <svg aria-hidden="true" viewBox="0 0 12 8" className="h-2 w-3" fill="none">
            <path
              d="M1 1.25L6 6.25L11 1.25"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </FieldShell>
  )
}

export function FormMessage({
  children,
  tone = "default",
}: {
  children: ReactNode
  tone?: "default" | "success" | "error"
}) {
  const toneClassName =
    tone === "success"
      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-500"
      : tone === "error"
        ? "border-rose-500/25 bg-rose-500/10 text-red-500"
        : "border-white/10 bg-dark text-grey-50"

  return (
    <div
      className={cx(
        "rounded-[22px] border px-4 py-3 text-[14px] font-normal leading-[1.5] tracking-[-0.01em]",
        toneClassName,
      )}
    >
      {children}
    </div>
  )
}
