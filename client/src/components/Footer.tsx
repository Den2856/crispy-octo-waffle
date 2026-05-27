import { type FormEvent, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { useI18n } from "../i18n"

type FooterLinkData = {
  key: string
  label: string
  to: string
  external?: boolean
}

type FooterSectionData = {
  brandLabel: string
  officeLabel: string
  address: string
  addressHref: string
  phoneLabel: string
  phone: string
  phoneHref: string
  emailLabel: string
  email: string
  emailHref: string
  companyTitle: string
  companyLinks: FooterLinkData[]
  helpTitle: string
  helpLinks: FooterLinkData[]
  subscribeTitle: string
  emailPlaceholder: string
  submitLabel: string
  consentPrefix: string
  privacyLabel: string
  consentSuffix: string
  copyright: string
}

function FooterTextLink({ item }: { item: FooterLinkData }) {
  const className =
    "group inline-flex w-fit flex-col gap-0.5 text-[16px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-50 transition-colors duration-300 hover:text-white"

  const underline = (
    <span className="h-px w-full overflow-hidden">
      <span className="block h-px origin-left scale-x-0 bg-white transition-transform duration-300 group-hover:scale-x-100" />
    </span>
  )

  if (item.external) {
    return (
      <a className={className} href={item.to} target="_blank" rel="noreferrer">
        <span>{item.label}</span>
        {underline}
      </a>
    )
  }

  return (
    <Link className={className} to={item.to}>
      <span>{item.label}</span>
      {underline}
    </Link>
  )
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-5">
      <span className="text-[14px] font-normal leading-[1.2] tracking-[-0.01em] text-grey-100">
        {title}
      </span>
      {children}
    </div>
  )
}

function FooterContactBlock({
  label,
  href,
  value,
  external = false,
}: {
  label: string
  href: string
  value: string
  external?: boolean
}) {
  const content = (
    <span className="whitespace-pre-line text-[18px] font-medium leading-[1.05] tracking-[-0.04em] text-white">
      {value}
    </span>
  )

  return (
    <div className="flex flex-col gap-[10px]">
      <span className="text-[14px] font-normal leading-[1.2] tracking-[-0.01em] text-grey-100">
        {label}
      </span>

      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        className="w-fit transition-opacity duration-300 hover:opacity-80"
      >
        {content}
      </a>
    </div>
  )
}

export default function Footer() {
  const { t } = useI18n()
  const section = t<FooterSectionData>("footer")

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  return (
    <footer className="w-full px-5 pb-5 md:px-10 md:pb-10">
      <div className="mx-auto w-full max-w-[1440px] rounded-[30px] bg-ink p-5 md:p-10">
        <div className="flex flex-col gap-10 md:gap-[50px]">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <Link to="/" className="inline-flex w-fit items-center gap-2 text-white">
              <img src="/logo.svg" alt="" aria-hidden="true" className="h-[26px] w-6 shrink-0" />
              <span className="text-[16px] font-medium leading-[1.5] tracking-[-0.01em]">
                {section.brandLabel}
              </span>
            </Link>
          </div>

          <div className="grid gap-10 md:gap-[50px] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_minmax(0,1.15fr)]">
            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-1 xl:gap-8">
              <FooterContactBlock
                label={section.officeLabel}
                href={section.addressHref}
                value={section.address}
                external
              />
              <FooterContactBlock label={section.phoneLabel} href={section.phoneHref} value={section.phone} />
              <FooterContactBlock label={section.emailLabel} href={section.emailHref} value={section.email} />
            </div>

            <div className="grid grid-cols-2 gap-8 xl:col-span-2 xl:grid-cols-2">
              <FooterColumn title={section.companyTitle}>
                <div className="flex flex-col gap-2">
                  {section.companyLinks.map((item) => (
                    <FooterTextLink key={item.key} item={item} />
                  ))}
                </div>
              </FooterColumn>

              <FooterColumn title={section.helpTitle}>
                <div className="flex flex-col gap-2">
                  {section.helpLinks.map((item) => (
                    <FooterTextLink key={item.key} item={item} />
                  ))}
                </div>
              </FooterColumn>
            </div>

            <div className="flex flex-col gap-5">
              <h3 className="text-[14px] font-medium leading-[1.05] tracking-[-0.04em] text-white">
                {section.subscribeTitle}
              </h3>

              <form onSubmit={handleSubmit} className="relative">
                <input
                  type="email"
                  placeholder={section.emailPlaceholder}
                  className="h-[58px] w-full rounded-full bg-black-200 px-[25px] pr-[95px] text-[14px] font-normal leading-[1.6] tracking-[-0.01em] text-white outline-none placeholder:text-grey-100"
                />

                <button
                  type="submit"
                  className="absolute bottom-[6px] right-[6px] top-[6px] rounded-full bg-white px-5 text-[14px] font-normal leading-[1.2] text-dark transition-transform duration-300 hover:scale-[1.02]"
                >
                  {section.submitLabel}
                </button>
              </form>

              <p className="text-[14px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-100">
                {section.consentPrefix}
                <Link
                  to="/privacy-policy"
                  className="text-grey-50 transition-colors duration-300 hover:text-white"
                >
                  {section.privacyLabel}
                </Link>
                {section.consentSuffix}
              </p>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6">
            <p className="text-[14px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-100">
              {section.copyright}
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
