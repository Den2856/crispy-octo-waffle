import { Link } from "react-router-dom"
import Header from "../components/Header"
import { useI18n } from "../i18n"

type StaticInfoPageProps = {
  titleKey: string
  descriptionKey: string
}

export default function StaticInfoPage({
  titleKey,
  descriptionKey,
}: StaticInfoPageProps) {
  const { t } = useI18n()

  return (
    <div className="relative min-h-screen bg-ink text-white">
      <div className="absolute inset-x-0 top-0 z-40">
        <Header />
      </div>

      <main className="mx-auto flex min-h-screen w-full max-w-[1200px] items-center px-5 pb-20 pt-[118px] md:px-10 md:pt-[145px]">
        <div className="max-w-[560px]">
          <h1 className="text-[46px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[64px]">
            {t(titleKey)}
          </h1>

          <p className="mt-5 text-[18px] font-normal leading-[1.6] tracking-[-0.02em] text-grey-50">
            {t(descriptionKey)}
          </p>

          <Link
            to="/"
            className="mt-8 inline-flex text-[16px] leading-[1.5] text-grey-50 transition-colors duration-300 hover:text-white"
          >
            {t("common.returnHome")}
          </Link>
        </div>
      </main>
    </div>
  )
}
