import { useI18n } from "../../i18n"
import { StepWrap } from "../ui/UiLib"

type Requirement = {
  key: string
  value: string
  label: string
  iconSrc: string
}

type RentalTermsSectionCopy = {
  title: string
  description: string
  assistant: {
    name: string
    role: string
    actionLabel: string
    phoneHref: string
    image: string
    imageAlt: string
  }
  requirements: Requirement[]
}

function RequirementCard({ item }: { item: Requirement }) {
  return (
    <article className="flex flex-col justify-between gap-5 rounded-[20px] bg-dark p-[25px]">
      <StepWrap>
        <img src={item.iconSrc} alt="" aria-hidden="true" className="size-6" />
      </StepWrap>

      <div className="flex flex-col justify-center gap-1">
        <h3 className="text-[18px] font-medium text-white">{item.value}</h3>
        <p className="text-base font-normal text-grey-50">{item.label}</p>
      </div>
    </article>
  )
}

export default function RentalTermsSection() {
  const { t } = useI18n()
  const section = t<RentalTermsSectionCopy>("rentalTerms")

  return (
    <section id="rental-terms" className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-[95px]">
      <div className="w-full rounded-[30px] bg-ink p-5 md:p-10">
        <div className="grid gap-10 xl:grid-cols-[minmax(0,520px)_minmax(0,1fr)] xl:gap-[60px]">
          <div className="flex flex-col justify-center gap-8">
            <div className="flex max-w-[500px] flex-col gap-[10px]">
              <h2 className="text-[44px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[54px]">
                {section.title}
              </h2>

              <p className="max-w-[310px] text-[18px] font-normal leading-[1.55] tracking-[-0.02em] text-grey-100">
                {section.description}
              </p>
            </div>

            <div className="inline-flex items-center gap-4 rounded-full p-[6px] pr-5">
              <img
                src={section.assistant.image}
                alt={section.assistant.imageAlt}
                className="size-[50px] rounded-full object-cover"
              />
              <div className="flex flex-col gap-1">
                <span className="text-[16px] font-medium leading-none tracking-[-0.03em] text-white">
                  {section.assistant.name}
                </span>
                <span className="text-[16px] font-normal leading-[1.4] tracking-[-0.01em] text-grey-100">
                  {section.assistant.role}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-start gap-5">
              <a
                href={section.assistant.phoneHref}
                className="inline-flex items-center justify-center rounded-full bg-white px-5 py-[15px] text-[14px] font-normal leading-none text-dark transition-transform duration-300 hover:scale-[1.02]"
              >
                {section.assistant.actionLabel}
              </a>
            </div>
          </div>

          <div className="grid gap-[15px] sm:grid-cols-2">
            {section.requirements.map((item) => (
              <RequirementCard key={item.key} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
