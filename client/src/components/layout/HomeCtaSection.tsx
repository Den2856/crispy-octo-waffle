import { useI18n } from "../../i18n"
import { PillLinkButton } from "../ui/UiLib"

type HomeCtaSectionCopy = {
  title: string
  mobileTitle?: string
  assistant: {
    name: string
    role: string
    image: string
    imageAlt: string
  }
  buttonLabel: string
  image: string
  imageAlt: string
}

export default function HomeCtaSection() {
  const { t } = useI18n()
  const section = t<HomeCtaSectionCopy>("homeCta")

  return (
    <section className="w-full py-24 md:pb-[100px] md:pt-[95px]">
      <div className="mx-auto flex w-full flex-col items-center gap-10 md:gap-[60px]">
        <div className="flex w-full flex-col items-start gap-10 px-5 md:items-center md:px-10">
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

          <div className="flex w-full flex-col items-start gap-10 md:items-center md:gap-[25px]">
            <div className="inline-flex items-center gap-4 rounded-full">
              <img
                src={section.assistant.image}
                alt={section.assistant.imageAlt}
                className="size-[52px] rounded-full object-cover"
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

            <PillLinkButton to="/booking" label={section.buttonLabel} className="px-5 py-[15px]" />
          </div>
        </div>

        <div className="relative h-[300px] w-full overflow-hidden rounded-[30px] bg-ink md:h-auto md:max-h-[1000px] md:aspect-[1.5/1]">
          <img
            src={section.image}
            alt={section.imageAlt}
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-x-0 top-0 h-[100px] bg-gradient-to-b from-black-50 to-transparent md:h-[190px]" />
          <div className="absolute inset-x-0 bottom-0 h-[100px] bg-gradient-to-t from-black-50 to-transparent md:h-[190px]" />
        </div>
      </div>
    </section>
  )
}
