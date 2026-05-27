import { useI18n } from "../../i18n"
import { Badge, PillLinkButton } from "../ui/UiLib"


export default function Hero() {
  
  const { t } = useI18n()

  return (
    <section className="relative flex h-screen min-h-[760px] w-full items-end justify-center overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="/hero.png"
          alt="Hero section background"
          aria-hidden="true"
          className="h-full w-full scale-[1.15] object-cover object-center brightness-[0.85]"
        />

        <div className="absolute inset-x-0 bottom-0 h-[467px] bg-[linear-gradient(to_top,rgba(8,8,8,1)_0%,rgba(8,8,8,0.95)_3%,rgba(8,8,8,0.88)_6%,rgba(8,8,8,0.79)_9%,rgba(8,8,8,0.69)_12%,rgba(8,8,8,0.59)_15%,rgba(8,8,8,0.49)_18%,rgba(8,8,8,0.39)_21%,rgba(8,8,8,0.31)_24%,rgba(8,8,8,0.24)_27%,rgba(8,8,8,0.18)_30%,rgba(8,8,8,0.13)_34%,rgba(8,8,8,0.09)_38%,rgba(8,8,8,0.06)_43%,rgba(8,8,8,0.04)_48%,rgba(8,8,8,0.02)_54%,rgba(8,8,8,0.01)_60%,rgba(8,8,8,0.005)_70%,rgba(8,8,8,0.002)_80%,rgba(8,8,8,0.001)_90%,rgba(8,8,8,0)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_28%,rgba(8,8,8,0.24),transparent_36%),linear-gradient(to_bottom,rgba(8,8,8,0.16),rgba(8,8,8,0.06)_24%,rgba(8,8,8,0)_46%)]" />
      </div>

      <div className="relative z-10 flex w-full max-w-[1440px] flex-col items-start gap-5 px-5 pb-10 sm:px-8 sm:pb-12 md:px-10 md:pb-[60px]">
        <Badge>
          {t("hero.badge")}
        </Badge>

        <div className="flex w-full flex-col gap-[30px]">
          <div className="flex flex-col items-start gap-[15px]">
            <h1 className="max-w-[600px] text-[46px] md:text-[64px] font-medium leading-[1.15] tracking-[-0.03em] text-white md:block">
              {t("hero.title")}
            </h1>


            <p className="max-w-[500px] text-[16px] font-normal leading-[1.6] tracking-[-0.01em] text-grey-50 sm:text-[18px] md:text-[22px] md:leading-[1.5]">
              {t("hero.description")}
            </p>
          </div>

          <PillLinkButton
            label={t("hero.chooseYourCar")}
            to="/cars"
            className="px-5 py-[15px] w-fit"
          />
        </div>
      </div>
    </section>
  )
}
