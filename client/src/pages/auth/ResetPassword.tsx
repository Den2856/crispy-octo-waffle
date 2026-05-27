import { useState, type FormEvent } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { resetPassword } from "../../api/auth"
import { useAuth } from "../../context/Auth"
import AuthShell from "../../components/auth/AuthShell"
import { FormInput, FormMessage } from "../../components/ui/FormControls"
import { useI18n } from "../../i18n"

type ResetPasswordCopy = {
  title: string
  description: string
  cardTitle: string
  cardDescription: string
  assistantRole: string
  privacyLabel: string
  passwordLabel: string
  confirmPasswordLabel: string
  submitLabel: string
  submitLoadingLabel: string
  successMessage: string
  missingToken: string
  passwordsMismatch: string
  errorMessage: string
  backToLogin: string
}

export default function ResetPassword() {
  const navigate = useNavigate()
  const { token } = useParams<{ token: string }>()
  const { t } = useI18n()
  const { refreshSession } = useAuth()
  const copy = t<ResetPasswordCopy>("auth.resetPassword")

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [message, setMessage] = useState("")
  const [messageTone, setMessageTone] = useState<"success" | "error">("error")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!token) {
      setMessageTone("error")
      setMessage(copy.missingToken)
      return
    }

    if (password !== confirmPassword) {
      setMessageTone("error")
      setMessage(copy.passwordsMismatch)
      return
    }

    setIsSubmitting(true)
    setMessage("")

    try {
      await resetPassword(token, {
        password,
      })

      await refreshSession()
      setMessageTone("success")
      setMessage(copy.successMessage)

      window.setTimeout(() => {
        navigate("/booking", { replace: true })
      }, 1200)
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

      <Link
        to="/login"
        className="mt-6 inline-flex w-fit text-[14px] font-medium leading-[1.5] tracking-[-0.01em] text-primary transition-colors duration-300 hover:text-white"
      >
        {copy.backToLogin}
      </Link>
    </AuthShell>
  )
}
