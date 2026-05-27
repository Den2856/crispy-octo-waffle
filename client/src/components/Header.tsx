import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { useI18n } from "../i18n"
import { useAuth } from "../context/Auth"
import { AccountAvatarDropdown } from "./ui/AccountAvatarDropdown"

type HeaderProps = {
  theme?: "light" | "dark"
  containerClassName?: string
}

type NavLinkItem = {
  label: string
  to: string
}

const HEADER_GRADIENT = "linear-gradient(to bottom, rgb(var(--c-black-50)) 0%, rgb(var(--c-black-50) / 0.95) 3%, rgb(var(--c-black-50) / 0.88) 6%, rgb(var(--c-black-50) / 0.79) 9%, rgb(var(--c-black-50) / 0.69) 12%, rgb(var(--c-black-50) / 0.59) 15%, rgb(var(--c-black-50) / 0.49) 18%, rgb(var(--c-black-50) / 0.39) 21%, rgb(var(--c-black-50) / 0.31) 24%, rgb(var(--c-black-50) / 0.24) 27%, rgb(var(--c-black-50) / 0.18) 30%, rgb(var(--c-black-50) / 0.13) 34%, rgb(var(--c-black-50) / 0.09) 38%, rgb(var(--c-black-50) / 0.06) 43%, rgb(var(--c-black-50) / 0.04) 48%, rgb(var(--c-black-50) / 0.02) 54%, rgb(var(--c-black-50) / 0.01) 60%, rgb(var(--c-black-50) / 0.005) 70%, rgb(var(--c-black-50) / 0.002) 80%, rgb(var(--c-black-50) / 0.001) 90%, rgb(var(--c-black-50) / 0) 100%)"


function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}


function MenuToggle({ isOpen, onClick, openLabel, closeLabel, }: { isOpen: boolean, onClick: () => void, openLabel: string, closeLabel: string }) {

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? closeLabel : openLabel}
      aria-expanded={isOpen}
      className="relative flex h-[25px] w-[25px] shrink-0 items-center justify-center"
    >
      <span
        className={cx(
          "absolute h-[2px] w-5 rounded-full bg-white transition-transform duration-300",
          isOpen ? "rotate-45" : "-translate-y-[3.5px]"
        )}
      />
      <span
        className={cx(
          "absolute h-[2px] w-5 rounded-full bg-white transition-transform duration-300",
          isOpen ? "-rotate-45" : "translate-y-[3.5px]"
        )}
      />
    </button>
  )
}

function Logo({ ariaLabel }: { ariaLabel: string }) {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2 text-white"
      aria-label={ariaLabel}
    >
      <img
        src="/logo.svg"
        alt=""
        aria-hidden="true"
        className="h-[26px] w-6 shrink-0"
      />
      <span className="text-[16px] font-medium leading-[1.5] tracking-[-0.01em]">
        Luxerra
      </span>
    </Link>
  )
}

function HeaderLink({ item, onClick, mobile = false, }: { item: NavLinkItem, onClick?: () => void, mobile?: boolean, }) {

  return (
    <Link
      to={item.to}
      onClick={onClick}
      className={cx(
        "group inline-flex flex-col justify-center gap-0.5 text-grey-50 transition-colors duration-200 hover:text-white",
        mobile ? "w-full items-start" : "w-auto items-center"
      )}
    >
      <span className="text-left text-[16px] font-normal leading-[1.6] tracking-[-0.01em]">
        {item.label}
      </span>
      <span className="h-px w-full overflow-hidden">
        <span className="block h-px origin-left scale-x-0 bg-white transition-transform duration-300 group-hover:scale-x-100" />
      </span>
    </Link>
  )
}

export default function Header({ containerClassName = "" }: HeaderProps) {

  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { user } = useAuth()
  const location = useLocation()
  const { t } = useI18n()

  const navLinks: NavLinkItem[] = [
    { label: t("navigation.cars"), to: "/cars" },
    { label: t("navigation.services"), to: "/services" },
    { label: t("navigation.offers"), to: "/offers" },
    { label: t("navigation.news"), to: "/news" },
  ]

  useEffect(() => {
    setIsMenuOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!isMenuOpen) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function handleResize() {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false)
      }
    }

    window.addEventListener("resize", handleResize)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("resize", handleResize)
    }
  }, [isMenuOpen])

  return (
    <header className="fixed z-40 w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[125px]"
        style={{ backgroundImage: HEADER_GRADIENT }}
      />

      <div
        className={cx(
          containerClassName,
          "relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-[15px] pt-5 md:px-10"
        )}
      >
        <nav className="hidden items-center gap-[10px] md:flex">
          <div className="flex min-w-0 flex-1 items-center justify-start">
            <Logo ariaLabel={t("navigation.homeLabel")} />
          </div>

          <div className="flex w-auto items-center gap-[28px] overflow-hidden lg:gap-[38px]">
            {navLinks.map((item) => (
              <HeaderLink key={item.label} item={item} />
            ))}
          </div>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-5 overflow-visible">
            <AccountAvatarDropdown user={user} />
          </div>
        </nav>

        <div className="md:hidden">
          <div className="w-full">
            <div
              className="overflow-hidden rounded-[30px] border border-black-200 bg-black-50"
              role={isMenuOpen ? "dialog" : undefined}
              aria-modal={isMenuOpen || undefined}
              aria-label={isMenuOpen ? t("navigation.menuLabel") : undefined}
            >
              <div className="flex items-center justify-between px-5 py-[18px]">
                <Logo ariaLabel={t("navigation.homeLabel")} />
                <MenuToggle
                  isOpen={isMenuOpen}
                  onClick={() => setIsMenuOpen((value) => !value)}
                  openLabel={t("navigation.openMenu")}
                  closeLabel={t("navigation.closeMenu")}
                />
              </div>

              {isMenuOpen ? (
                <>
                  <div className="flex w-full flex-col items-start gap-[15px] px-5 pb-[10px]">
                    {navLinks.map((item) => (
                      <HeaderLink
                        key={item.label}
                        item={item}
                        mobile
                        onClick={() => setIsMenuOpen(false)}
                      />
                    ))}
                  </div>

                  <div className="flex w-full items-center justify-start gap-5 px-5 pb-5">
                    <AccountAvatarDropdown user={user} mobile onNavigate={() => setIsMenuOpen(false)} />
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
