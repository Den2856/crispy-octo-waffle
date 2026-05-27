import { useState } from "react"
import { useI18n } from "../../i18n"

type FaqSectionCopy = {
  title: string
  items: Array<{
    key: string
    question: string
    answer: string
  }>
}

function PlusIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`size-6 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
      fill="none"
    >
      <path
        d="M12 5V19M5 12H19"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function FaqSection() {
  const { t } = useI18n()
  const [openKey, setOpenKey] = useState<string | null>(null)
  const section = t<FaqSectionCopy>("faq")

  return (
    <section id="faq" className="mx-auto w-full max-w-[1440px] px-5 py-24 md:px-10 md:py-[95px]">
      <div className="grid gap-10 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)] xl:gap-20">
        <h2 className="text-[44px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[54px]">
          {section.title}
        </h2>

        <div className="flex flex-col">
          {section.items.map((item) => {
            const isOpen = openKey === item.key

            return (
              <article key={item.key} className="border-b border-white/10 py-6 first:pt-0">
                <button
                  type="button"
                  onClick={() =>
                    setOpenKey((current) => (current === item.key ? null : item.key))
                  }
                  className="flex w-full items-start justify-between gap-6 text-left"
                  aria-expanded={isOpen}
                  aria-label={isOpen ? t("home.closeAnswer") : t("home.openAnswer")}
                >
                  <span className="text-[18px] font-medium leading-[1.15] tracking-[-0.03em] text-white">
                    {item.question}
                  </span>
                  <span className="pt-1 text-white">
                    <PlusIcon isOpen={isOpen} />
                  </span>
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ${
                    isOpen ? "mt-5 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[920px] text-base font-normal leading-[1.65] tracking-[-0.02em] text-grey-50">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
