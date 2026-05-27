import { useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { forgotPassword } from "../../api/auth"
import AuthShell from "../../components/auth/AuthShell"
import { FormInput, FormMessage } from "../../components/ui/FormControls"
import { useI18n } from "../../i18n"

type ForgotPasswordCopy = {
  title: string
  description: string
  cardTitle: string
  cardDescription: string
  assistantRole: string
  privacyLabel: string
  emailLabel: string
  submitLabel: string
  submitLoadingLabel: string
  successMessage: string
  errorMessage: string
  backToLogin: string
}

export default function ForgotPassword() {
  const { locale, t } = useI18n()
  const copy = t<ForgotPasswordCopy>("auth.forgotPassword")

  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [messageTone, setMessageTone] = useState<"success" | "error">("success")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setMessage("")

    try {
      await forgotPassword({
        email,
        locale,
      })

      setMessageTone("success")
      setMessage(copy.successMessage)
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
          placeholder={copy.emailLabel}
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
