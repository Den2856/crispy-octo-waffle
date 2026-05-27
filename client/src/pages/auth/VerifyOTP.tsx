import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ClipboardEvent } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/Auth"
import AuthShell from "../../components/auth/AuthShell"
import { FormMessage } from "../../components/ui/FormControls"
import { useI18n } from "../../i18n"

type VerifyOTPCopy = {
  title: string
  description: string
  cardTitle: string
  cardDescription: string
  privacyLabel: string
  submitLabel: string
  submitLoadingLabel: string
  successMessage: string
  errorMessage: string
  resendLabel: string
  resendAction: string
  resendSuccessMessage: string
  expiredMessage: string
  backLabel: string
}

const OTP_LENGTH = 6

export default function VerifyOTP() {
  const navigate = useNavigate()
  const { locale, t } = useI18n()
  const { verifyMfa, resendMfa, mfaPending, clearMfaPending, isAuthenticated, status } = useAuth()
  const copy = t<VerifyOTPCopy>("auth.verifyOTP")

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""))
  const [message, setMessage] = useState("")
  const [messageTone, setMessageTone] = useState<"success" | "error">("error")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const inputRefs = useRef<Array<HTMLInputElement | null>>(Array(OTP_LENGTH).fill(null))

  useEffect(() => {
    if (status === "authenticated" && isAuthenticated) {
      navigate("/booking", { replace: true })
    }
  }, [isAuthenticated, navigate, status])

  useEffect(() => {
    if (status !== "loading" && !mfaPending) {
      navigate("/login", { replace: true })
    }
  }, [mfaPending, navigate, status])

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  function handleChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1)
    const nextOtp = [...otp]
    nextOtp[index] = digit
    setOtp(nextOtp)

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace") {
      if (otp[index]) {
        const nextOtp = [...otp]
        nextOtp[index] = ""
        setOtp(nextOtp)
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus()
      }
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault()
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH)
    if (!pasted) return
    const nextOtp = [...otp]
    for (let i = 0; i < pasted.length; i++) {
      nextOtp[i] = pasted[i]
    }
    setOtp(nextOtp)
    const lastFilledIndex = Math.min(pasted.length - 1, OTP_LENGTH - 1)
    inputRefs.current[lastFilledIndex]?.focus()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = otp.join("")

    if (code.length < OTP_LENGTH) {
      setMessageTone("error")
      setMessage("Please enter all 6 digits.")
      return
    }

    if (!mfaPending) {
      navigate("/login", { replace: true })
      return
    }

    setIsSubmitting(true)
    setMessage("")

    try {
      await verifyMfa({ tempToken: mfaPending.tempToken, code })
      setMessageTone("success")
      setMessage(copy.successMessage)
      navigate("/booking", { replace: true })
    } catch (error) {
      setMessageTone("error")
      setMessage(error instanceof Error ? error.message : copy.errorMessage)
      setOtp(Array(OTP_LENGTH).fill(""))
      inputRefs.current[0]?.focus()
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResend() {
    if (!mfaPending) {
      navigate("/login", { replace: true })
      return
    }

    setIsResending(true)
    setMessage("")

    try {
      await resendMfa(locale)
      setOtp(Array(OTP_LENGTH).fill(""))
      setMessageTone("success")
      setMessage(copy.resendSuccessMessage)
      inputRefs.current[0]?.focus()
    } catch (error) {
      setMessageTone("error")
      setMessage(error instanceof Error ? error.message : copy.errorMessage)
    } finally {
      setIsResending(false)
    }
  }

  function handleBack() {
    clearMfaPending()
    navigate("/login", { replace: true })
  }

  const isComplete = otp.every((d) => d !== "")

  return (
    <AuthShell
      title={copy.title}
      description={copy.description}
      cardTitle={copy.cardTitle}
      cardDescription={mfaPending?.email ? `${copy.cardDescription} ${mfaPending.email}` : copy.cardDescription}
      assistantRole=""
      privacyLabel={copy.privacyLabel}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex justify-between gap-2">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => { inputRefs.current[index] = el }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              autoComplete="one-time-code"
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              aria-label={`Digit ${index + 1}`}
              className={[
                "h-[62px] w-full rounded-[14px] border text-center text-[28px] font-medium tracking-[0.04em] text-white outline-none transition-all duration-200",
                "bg-white/5 backdrop-blur-sm",
                digit
                  ? "border-primary/80 shadow-[0_0_0_3px_rgba(229,191,117,0.15)]"
                  : "border-white/12 focus:border-primary/60 focus:shadow-[0_0_0_3px_rgba(229,191,117,0.1)]",
                "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
              ].join(" ")}
            />
          ))}
        </div>

        {message ? <FormMessage tone={messageTone}>{message}</FormMessage> : null}

        <button
          type="submit"
          disabled={isSubmitting || !isComplete}
          className="inline-flex h-[58px] w-full items-center justify-center rounded-[18px] bg-[linear-gradient(135deg,#f3dfb3_0%,#d5b777_45%,#8f6d35_100%)] px-7 text-[15px] font-medium leading-[1.2] tracking-[0.08em] text-black-50 uppercase shadow-[0_20px_40px_rgba(143,109,53,0.24)] transition-transform duration-300 hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? copy.submitLoadingLabel : copy.submitLabel}
        </button>

        <div className="flex flex-col items-center gap-3 text-[14px] font-normal leading-[1.5] tracking-[-0.01em] text-grey-100 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={() => void handleResend()}
            disabled={isSubmitting || isResending}
            className="transition-colors duration-300 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isResending ? copy.submitLoadingLabel : `${copy.resendLabel} ${copy.resendAction}`}
          </button>

          <button
            type="button"
            onClick={handleBack}
            className="transition-colors duration-300 hover:text-white"
          >
            {copy.backLabel}
          </button>
        </div>
      </form>
    </AuthShell>
  )
}
