import { useEffect, useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "../../context/Auth"
import AuthShell from "../../components/auth/AuthShell"
import { FormInput, FormMessage } from "../../components/ui/FormControls"
import { useI18n } from "../../i18n"

type LoginCopy = {
  title: string
  description: string
  cardTitle: string
  cardDescription: string
  assistantRole: string
  privacyLabel: string
  emailLabel: string
  passwordLabel: string
  emailPlaceholder: string
  submitLabel: string
  submitLoadingLabel: string
  forgotLabel: string
  registerPrefix: string
  registerLabel: string
  successMessage: string
  errorMessage: string
}

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { locale, t } = useI18n()
  const { login, isAuthenticated, status } = useAuth()
  const copy = t<LoginCopy>("auth.login")
  const redirectTo =
    typeof location.state === "object" &&
    location.state !== null &&
    "from" in location.state &&
    typeof location.state.from === "string"
      ? location.state.from
      : "/booking"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")
  const [messageTone, setMessageTone] = useState<"success" | "error">("error")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (status === "authenticated" && isAuthenticated) {
      navigate(redirectTo, { replace: true })
    }
  }, [isAuthenticated, navigate, redirectTo, status])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setMessage("")

    try {
      const result = await login({ email, password, locale })

      if ("mfaRequired" in result && result.mfaRequired) {
        navigate("/verify-otp", { replace: true })
        return
      }

      setMessageTone("success")
      setMessage(copy.successMessage)
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setMessageTone("error")
      setMessage(error instanceof Error ? error.message : copy.errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      title={copy.title}
      description={copy.description}
      cardTitle={copy.cardTitle}
      cardDescription={copy.cardDescription}
      assistantRole={copy.assistantRole}
      privacyLabel={copy.privacyLabel}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <FormInput
          label={copy.emailLabel}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={copy.emailPlaceholder}
          required
        />

        <FormInput
          label={copy.passwordLabel}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={copy.passwordLabel}
          required
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-[14px] font-medium leading-[1.5] tracking-[-0.01em] text-primary transition-colors duration-300 hover:text-white"
          >
            {copy.forgotLabel}
          </Link>
        </div>

        {message ? <FormMessage tone={messageTone}>{message}</FormMessage> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-[58px] w-full bg-primary items-center justify-center rounded-[18px] px-7 text-[15px] font-medium leading-[1.2] tracking-[0.08em] text-black-50 uppercase transition-transform duration-300 hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? copy.submitLoadingLabel : copy.submitLabel}
        </button>
      </form>

      <div className="mt-6 flex flex-col gap-3">
        <p className="text-[14px] font-normal leading-[1.5] tracking-[-0.01em] text-grey-100">
          {copy.registerPrefix}{" "}
          <Link to="/register" className="text-primary transition-colors duration-300 hover:text-white">
            {copy.registerLabel}
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
