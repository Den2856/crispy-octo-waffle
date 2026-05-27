import { useI18n } from "../../i18n"
import { StepWrap } from "../ui/UiLib"

type StepItem = {
  key: string
  number: string
  title: string
  description: string
}

type HowToRentSectionCopy = {
  title: string
  image: string
  imageAlt: string
  steps: StepItem[]
}

function StepCard({ step }: { step: StepItem }) {
  return (
    <article className="flex h-full flex-col items-center justify-center gap-5 rounded-[20px] bg-ink px-5 py-[60px] md:min-h-[210px]">
      <StepWrap>
        <span className="font-bold">{step.number}</span>
      </StepWrap>
      <div className="flex flex-col items-center justify-center gap-3">
        <h3 className="text-[18px] font-medium leading-[1.05] tracking-[-0.04em] text-white">
          {step.title}
        </h3>
        <p className="text-center text-base font-normal leading-[1.55] tracking-[-0.02em] text-grey-50">
          {step.description}
        </p>
      </div>
    </article>
  )
}

export default function HowToRentSection() {
  const { t } = useI18n()
  const section = t<HowToRentSectionCopy>("howToRent")

  return (
    <section id="how-to-rent" className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-[95px]">
      <div className="flex w-full flex-col gap-10 md:gap-[60px]">
        <h2 className="text-center text-[44px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[72px]">
          {section.title}
        </h2>

        <div className="grid gap-[15px] xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)] xl:items-stretch">
          <div className="relative aspect-square overflow-hidden rounded-[30px] bg-ink xl:h-full xl:aspect-auto">
            <img
              src={section.image}
              alt={section.imageAlt}
              className="h-full w-full object-cover xl:absolute xl:inset-0"
            />
          </div>

          <div className="grid gap-[15px] sm:grid-cols-2 xl:h-full xl:grid-rows-2">
            {section.steps.map((step) => (
              <StepCard key={step.key} step={step} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
