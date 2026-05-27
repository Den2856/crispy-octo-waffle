import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../../context/Auth"
import AuthShell from "../../components/auth/AuthShell"
import { FormInput, FormMessage } from "../../components/ui/FormControls"
import { useI18n } from "../../i18n"

type RegisterCopy = {
  title: string
  description: string
  cardTitle: string
  cardDescription: string
  assistantRole: string
  privacyLabel: string
  fullNameLabel: string
  emailLabel: string
  passwordLabel: string
  confirmPasswordLabel: string
  submitLabel: string
  submitLoadingLabel: string
  loginPrefix: string
  loginLabel: string
  passwordsMismatch: string
  successMessage: string
  errorMessage: string
}

export default function Register() {
  const navigate = useNavigate()
  const { t } = useI18n()
  const { register, isAuthenticated, status } = useAuth()
  const copy = t<RegisterCopy>("auth.register")

  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [message, setMessage] = useState("")
  const [messageTone, setMessageTone] = useState<"success" | "error">("error")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (status === "authenticated" && isAuthenticated) {
      navigate("/booking", { replace: true })
    }
  }, [isAuthenticated, navigate, status])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (password !== confirmPassword) {
      setMessageTone("error")
      setMessage(copy.passwordsMismatch)
      return
    }

    setIsSubmitting(true)
    setMessage("")

    try {
      await register({
        fullName,
        email,
        password,
      })

      setMessageTone("success")
      setMessage(copy.successMessage)
      navigate("/booking", { replace: true })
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
          label={copy.fullNameLabel}
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder={copy.fullNameLabel}
          required
        />

        <FormInput
          label={copy.emailLabel}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={copy.emailLabel}
          required
        />

        <FormInput
          label={copy.passwordLabel}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={copy.passwordLabel}
          required
        />

        <FormInput
          label={copy.confirmPasswordLabel}
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder={copy.confirmPasswordLabel}
          required
        />

        {message ? <FormMessage tone={messageTone}>{message}</FormMessage> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-[58px] w-full items-center justify-center rounded-[18px] bg-[linear-gradient(135deg,#f3dfb3_0%,#d5b777_45%,#8f6d35_100%)] px-7 text-[15px] font-medium leading-[1.2] tracking-[0.08em] text-black-50 uppercase shadow-[0_20px_40px_rgba(143,109,53,0.24)] transition-transform duration-300 hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? copy.submitLoadingLabel : copy.submitLabel}
        </button>
      </form>

      <p className="mt-6 text-[14px] font-normal leading-[1.5] tracking-[-0.01em] text-grey-100">
        {copy.loginPrefix}{" "}
        <Link to="/login" className="text-primary transition-colors duration-300 hover:text-white">
          {copy.loginLabel}
        </Link>
      </p>
    </AuthShell>
  )
}
