import Footer from "../components/Footer"
import Header from "../components/Header"
import { useI18n } from "../i18n"

type PrivacySection = {
  title: string
  paragraphs: string[]
}

type PrivacyCopy = {
  title: string
  updatedLabel: string
  updatedDate: string
  intro: string
  sections: PrivacySection[]
}

export default function PrivacyPolicy() {
  const { t } = useI18n()
  const copy = t<PrivacyCopy>("privacyPolicy")

  return (
    <div className="relative min-h-screen bg-black-50 text-white">
      <div className="absolute inset-x-0 top-0 z-40">
        <Header />
      </div>

      <main className="mx-auto w-full max-w-[1440px] px-5 pb-20 pt-[118px] md:px-10 md:pb-24 md:pt-[145px]">
        <section className="rounded-[30px] bg-black-50 py-6 md:py-10">
          <div className="max-w-[860px]">
            <div className="max-w-[520px]">
              <h1 className="text-[44px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[72px]">
                {copy.title}
              </h1>

              <p className="mt-4 text-[16px] font-medium leading-[1.4] tracking-[-0.02em] text-grey-100">
                <span className="text-grey-100">{copy.updatedLabel} </span>
                <span className="text-grey-50">{copy.updatedDate}</span>
              </p>
            </div>

            <div className="mt-10 flex flex-col gap-10 text-[16px] font-normal leading-[1.75] tracking-[-0.01em] text-grey-50 md:mt-14 md:text-[18px]">
              <p>{copy.intro}</p>

              {copy.sections.map((section) => (
                <section key={section.title} className="flex flex-col gap-4">
                  <h2 className="text-[22px] font-medium leading-[1.15] tracking-[-0.04em] text-white md:text-[26px]">
                    {section.title}
                  </h2>

                  <div className="flex flex-col gap-3">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
