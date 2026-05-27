import { useI18n } from "../../i18n"

type BenefitItem = {
  key: string
  title: string
  description: string
  mobileDescription?: string
  image: string
  imageAlt: string
  brightness: number
}

type BenefitsSectionCopy = {
  title: string
  mobileTitle?: string
  items: BenefitItem[]
}

function BenefitCard({ item }: { item: BenefitItem }) {
  
  return (
    <article className="relative h-[400px] overflow-hidden rounded-[30px] bg-ink md:h-auto md:aspect-[1.674/1] xl:aspect-[1.805/1]">
      <img
        src={item.image}
        alt={item.imageAlt}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ filter: `brightness(${item.brightness / 100})` }}
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black-50 via-black-50/45 to-transparent" />

      <div className="relative flex h-full items-end p-6 md:p-[30px]">
        <div className="max-w-[420px]">
          <h3 className="text-[18px] font-medium leading-[0.98] tracking-[-0.05em] text-white">
            {item.title}
          </h3>

          <p className="mt-3 text-base font-normal leading-[1.6] tracking-[-0.02em] text-grey-50">
            {item.mobileDescription || item.description}
          </p>
        </div>
      </div>
    </article>
  )
}

export default function BenefitsSection() {
  const { t } = useI18n()
  const section = t<BenefitsSectionCopy>("benefits")

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-[95px]">
      <div className="flex w-full flex-col gap-10 md:gap-[60px] xl:gap-20">
        {section.mobileTitle ? (
          <>
            <h2 className="whitespace-pre-line text-left text-[44px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:hidden">
              {section.mobileTitle}
            </h2>
            <h2 className="hidden whitespace-pre-line text-center text-[72px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:block">
              {section.title}
            </h2>
          </>
        ) : (
          <h2 className="whitespace-pre-line text-left text-[44px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-center md:text-[72px]">
            {section.title}
          </h2>
        )}

        <div className="grid gap-[15px] md:grid-cols-2">
          {section.items.map((item) => (
            <BenefitCard key={item.key} item={item} />
          ))}
        </div>
      </div>
    </section>
  )
}
