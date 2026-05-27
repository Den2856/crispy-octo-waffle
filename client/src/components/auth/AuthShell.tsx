import { type ReactNode } from "react"
import { Link } from "react-router-dom"
import { X } from "lucide-react"

type AuthShellProps = {
  title: string
  description: string
  cardTitle: string
  cardDescription: string
  assistantRole: string
  privacyLabel: string
  children: ReactNode
}

function BrandMark() {
  return (
    <div className="inline-flex items-center gap-2.5">
      <img src="/logo.svg" alt="" aria-hidden="true" className="h-[18px] w-4" />

      <span className="text-[15px] font-medium leading-none tracking-[0.14em] text-white uppercase">
        Luxerra
      </span>
    </div>
  )
}

export default function AuthShell({ title, description, cardTitle, cardDescription, privacyLabel, children,}: AuthShellProps) {
  
  return (
    <div className="relative min-h-screen overflow-hidden bg-black-50 text-white">


      <main className="relative z-10 flex min-h-screen items-center justify-center px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-10">
        <div className="w-full max-w-[1184px] overflow-hidden rounded-[32px] border border-white/10 bg-black-50/55 shadow-[0_45px_120px_rgba(0,0,0,0.52)] backdrop-blur-xl lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(380px,456px)]">
          <section className="relative hidden min-h-[860px] overflow-hidden lg:flex">
            <img
              src="/hero.png"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-[linear-gradient(150deg,rgba(8,8,8,0.08)_0%,rgba(8,8,8,0.3)_42%,rgba(8,8,8,0.9)_100%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_18%,rgba(229,191,117,0.34),transparent_28%),radial-gradient(circle_at_76%_14%,rgba(255,255,255,0.12),transparent_20%),radial-gradient(circle_at_78%_84%,rgba(156,116,45,0.32),transparent_30%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0)_0%,rgba(8,8,8,0.18)_30%,rgba(8,8,8,0.72)_78%,rgba(8,8,8,0.92)_100%)]" />

            <div className="relative z-10 flex flex-1 flex-col gap-40 p-12 xl:p-14">
              <Link to="/" className="inline-flex items-center" aria-label="Luxerra home">
                <BrandMark />
              </Link>

              <div className="max-w-[560px]">
                <h1 className="text-[64px] font-medium leading-[0.96] tracking-[-0.06em] text-white xl:text-[74px]">
                  {title}
                </h1>

                <p className="mt-6 max-w-[500px] text-[18px] font-normal leading-[1.6] tracking-[-0.02em] text-grey-50">
                  {description}
                </p>
              </div>
            </div>
          </section>

          <section className="relative flex flex-col px-5 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6 lg:min-h-[860px] lg:bg-[linear-gradient(180deg,rgba(8,8,8,0.96)_0%,rgba(14,14,14,0.93)_100%)] lg:px-12 lg:py-12">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 lg:hidden">
              <div className="absolute left-[-12%] top-[-4%] h-44 w-44 rounded-full bg-primary/18 blur-[74px]" />
              <div className="absolute bottom-[12%] right-[-12%] h-40 w-40 rounded-full bg-white/6 blur-[72px]" />
            </div>

            <div className="relative z-10 flex items-center justify-between">
              <Link to="/" className="inline-flex items-center" aria-label="Luxerra home">
                <BrandMark />
              </Link>

              <Link
                to="/"
                aria-label="Close authentication"
                className="inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-grey-50 transition-colors duration-300 hover:text-white"
              >
                <X size={18} strokeWidth={1.75} />
              </Link>
            </div>

            <div className="relative z-10 mt-10 flex flex-1 flex-col lg:mt-14">
              <div className="max-w-[400px]">
                <h2 className="text-[40px] font-medium leading-[0.98] tracking-[-0.06em] text-white sm:text-[46px]">
                  {cardTitle}
                </h2>

                <p className="mt-4 text-[15px] font-normal leading-[1.65] tracking-[-0.01em] text-grey-50 sm:text-[16px]">
                  {cardDescription}
                </p>
              </div>

              <div className="mt-8 flex-1 lg:mt-10 flex flex-col">{children}</div>

              <div className="mt-8 border-t border-white/10 pt-5">
                <Link
                  to="/privacy-policy"
                  className="text-[14px] font-normal leading-[1.5] tracking-[-0.01em] text-grey-100 transition-colors duration-300 hover:text-white"
                >
                  {privacyLabel}
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
