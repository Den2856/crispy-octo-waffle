import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  Check,
  ChevronRight,
  Columns2,
  Globe2,
  Heart,
  HelpCircle,
  LogIn,
  LogOut,
  Palette,
  Settings,
  User,
  UserPlus,
  type LucideIcon,
} from "lucide-react"
import { useAuth } from "../../context/Auth"
import { useI18n } from "../../i18n"
import type { AuthUser } from "../../types/auth"

type AccountAvatarDropdownProps = {
  user: AuthUser | null
  onNavigate?: () => void
  mobile?: boolean
}

type MenuLinkProps = {
  icon: LucideIcon
  label: string
  to: string
  shortcut: string
  onNavigate: () => void
}

const ACCENT_STORAGE_KEY = "luxerra:primary-accent:v1"
const ACCENT_OPTIONS = [
  { id: "gold", hex: "#ffcd00", rgb: "255 205 0" },
  { id: "blue", hex: "#1598ff", rgb: "21 152 255" },
  { id: "emerald", hex: "#01b574", rgb: "1 181 116" },
  { id: "coral", hex: "#ee5d50", rgb: "238 93 80" },
] as const

const shortcuts = {
  profile: "Alt+P",
  settings: "Alt+S",
  accent: "Alt+A",
  language: "Alt+L",
  favorites: "Alt+F",
  compare: "Alt+C",
  support: "Alt+H",
  signIn: "Alt+I",
  register: "Alt+R",
  signOut: "Alt+Q",
} as const

type AccentId = (typeof ACCENT_OPTIONS)[number]["id"]

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

function getUserInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const initials = parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`
    : parts[0]?.slice(0, 1)

  return (initials || "U").toUpperCase()
}

function getAccentOption(id: AccentId) {
  return ACCENT_OPTIONS.find((option) => option.id === id) || ACCENT_OPTIONS[0]
}

function getInitialAccent(): AccentId {
  if (typeof window === "undefined") {
    return ACCENT_OPTIONS[0].id
  }

  const savedAccent = window.localStorage.getItem(ACCENT_STORAGE_KEY)
  const option = ACCENT_OPTIONS.find((item) => item.id === savedAccent)

  return option?.id || ACCENT_OPTIONS[0].id
}

function ShortcutBadge({ label }: { label: string }) {
  return (
    <span className="shrink-0 rounded-[7px] border border-white/10 bg-white/[0.04] px-1.5 py-1 text-[10px] font-semibold leading-none text-grey-100">
      {label}
    </span>
  )
}

function MenuLink({ icon: Icon, label, to, shortcut, onNavigate }: MenuLinkProps) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      aria-keyshortcuts={shortcut}
      className="flex h-10 items-center gap-3 rounded-[10px] px-3 text-[14px] font-semibold leading-none text-grey-50 transition-colors duration-200 hover:bg-white/[0.07] hover:text-white"
    >
      <Icon className="size-[17px] shrink-0 text-grey-100" strokeWidth={1.9} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <ShortcutBadge label={shortcut} />
    </Link>
  )
}

function SupportPanel({ mobile }: { mobile: boolean }) {
  const { t } = useI18n()
  const supportLinks = [
    { label: t("navigation.helpCenter"), href: "/#faq" },
    { label: t("navigation.contactSupport"), href: "mailto:info@luxerra.com" },
    { label: t("navigation.sendFeedback"), href: "mailto:info@luxerra.com?subject=Luxerra%20feedback" },
  ]

  return (
    <div
      className={cx(
        mobile
          ? "mt-1 rounded-[12px] border border-white/10 bg-black-50 p-2 shadow-[0_22px_55px_rgba(0,0,0,0.38)]"
          : "absolute right-full top-0 w-[258px] pr-2"
      )}
    >
      <div className={cx(!mobile && "rounded-[12px] border border-white/10 bg-black-50 p-2 shadow-[0_22px_55px_rgba(0,0,0,0.38)]")}>
        {supportLinks.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="block rounded-[9px] px-3 py-3 text-[14px] font-semibold leading-none text-grey-50 transition-colors duration-200 hover:bg-white/[0.07] hover:text-white"
          >
            {item.label}
          </a>
        ))}
      </div>
    </div>
  )
}

export function AccountAvatarDropdown({
  user,
  onNavigate,
  mobile = false,
}: AccountAvatarDropdownProps) {
  
  const { locale, setLocale, t } = useI18n()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [isAccentOpen, setIsAccentOpen] = useState(false)
  const [selectedAccent, setSelectedAccent] = useState<AccentId>(getInitialAccent)
  const [isSupportOpen, setIsSupportOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  const isGuest = !user
  const userName = user?.fullName || String(t("navigation.guestTitle") || "Guest")
  const userEmail = user?.email || String(t("navigation.guestSubtitle") || "Browse Luxerra")
  const initials = user ? getUserInitials(userName) : "LX"
  const selectedAccentOption = getAccentOption(selectedAccent)

  useEffect(() => {
    document.documentElement.style.setProperty("--color-primary", selectedAccentOption.rgb)
    window.localStorage.setItem(ACCENT_STORAGE_KEY, selectedAccentOption.id)
  }, [selectedAccentOption])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handlePointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setIsAccentOpen(false)
        setIsSupportOpen(false)
      }
    }

    function isEditableTarget(target: EventTarget | null) {
      if (!(target instanceof HTMLElement)) {
        return false
      }

      const tagName = target.tagName.toLowerCase()

      return target.isContentEditable || tagName === "input" || tagName === "textarea" || tagName === "select"
    }

    function runShortcut(event: KeyboardEvent, code: string, action: () => void) {
      if (event.code !== code) {
        return false
      }

      event.preventDefault()
      event.stopPropagation()
      action()

      return true
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false)
        setIsAccentOpen(false)
        setIsSupportOpen(false)
        return
      }

      if (isEditableTarget(event.target) || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return
      }

      (isGuest
        ? runShortcut(event, "KeyI", () => {
            navigate("/login")
            handleNavigate()
          })
        : runShortcut(event, "KeyP", () => {
            navigate("/dashboard/profile")
            handleNavigate()
          })) ||
        runShortcut(event, "KeyS", () => {
          if (!isGuest) {
            navigate("/dashboard/profile")
            handleNavigate()
          }
        }) ||
        runShortcut(event, "KeyA", () => {
          setIsAccentOpen((current) => !current)
          setIsSupportOpen(false)
        }) ||
        runShortcut(event, "KeyL", () => {
          setLocale(locale === "ru" ? "en" : "ru")
          setIsAccentOpen(false)
          setIsSupportOpen(false)
        }) ||
        runShortcut(event, "KeyF", () => {
          navigate("/favorites")
          handleNavigate()
        }) ||
        runShortcut(event, "KeyC", () => {
          navigate("/compare")
          handleNavigate()
        }) ||
        runShortcut(event, "KeyH", () => {
          setIsSupportOpen((current) => !current)
          setIsAccentOpen(false)
        }) ||
        runShortcut(event, "KeyR", () => {
          if (isGuest) {
            navigate("/register")
            handleNavigate()
          }
        }) ||
        runShortcut(event, "KeyQ", () => {
          if (!isGuest) {
            void handleLogout()
          }
        })
    }

    document.addEventListener("mousedown", handlePointerDown)
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isGuest, isOpen, locale, navigate, setLocale])

  function handleNavigate() {
    setIsOpen(false)
    setIsAccentOpen(false)
    setIsSupportOpen(false)
    onNavigate?.()
  }

  async function handleLogout() {
    await logout()
    handleNavigate()
  }

  function handleLanguageChange(nextLocale: "ru" | "en") {
    setLocale(nextLocale)
    setIsAccentOpen(false)
    setIsSupportOpen(false)
  }

  return (
    <div ref={rootRef} className={cx("relative", mobile && "w-full")}>
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-label={t("navigation.accountMenu")}
        aria-expanded={isOpen}
        className={cx(
          "flex items-center gap-3 rounded-full border border-white/10 bg-black-200 text-white shadow-[0_14px_30px_rgba(0,0,0,0.24)] transition-colors duration-200 hover:border-primary/60",
          mobile ? "h-14 w-full px-2 pr-5 text-left" : "h-12 w-12 justify-center p-1"
        )}
      >
        {user?.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt=""
            aria-hidden="true"
            className="size-10 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-[14px] font-bold text-black-50"
          >
            {initials}
          </span>
        )}
        {mobile ? (
          <span className="min-w-0">
            <span className="block truncate text-[14px] font-semibold leading-tight">
              {userName}
            </span>
            <span className="mt-1 block truncate text-[12px] font-medium leading-tight text-grey-100">
              {userEmail}
            </span>
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <div
          className={cx(
            "z-50 w-[282px] rounded-[14px] border border-white/10 bg-black-50 p-2 text-white shadow-[0_28px_70px_rgba(0,0,0,0.48)]",
            mobile ? "mt-3 w-full" : "absolute right-0 top-[calc(100%+10px)]"
          )}
        >
          <div className="flex items-center gap-3 rounded-[12px] px-2 py-2">
            <span className="relative shrink-0">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt=""
                  aria-hidden="true"
                  className="size-10 rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="grid size-10 place-items-center rounded-full bg-primary text-[14px] font-bold text-black-50"
                >
                  {initials}
                </span>
              )}
              <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-black-50 bg-[#22c55e]" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold leading-tight">
                {userName}
              </span>
              <span className="mt-1 block truncate text-[13px] font-medium leading-tight text-grey-100">
                {userEmail}
              </span>
            </span>
          </div>

          <div className="my-2 h-px bg-white/10" />

          {isGuest ? (
            <>
              <MenuLink
                icon={LogIn}
                label={t("navigation.signIn")}
                to="/login"
                shortcut={shortcuts.signIn}
                onNavigate={handleNavigate}
              />
              <MenuLink
                icon={UserPlus}
                label={t("navigation.createAccount")}
                to="/register"
                shortcut={shortcuts.register}
                onNavigate={handleNavigate}
              />
            </>
          ) : (
            <>
              <MenuLink
                icon={User}
                label={t("navigation.profile")}
                to="/dashboard/profile"
                shortcut={shortcuts.profile}
                onNavigate={handleNavigate}
              />
              <MenuLink
                icon={Settings}
                label={t("navigation.settings")}
                to="/dashboard/profile"
                shortcut={shortcuts.settings}
                onNavigate={handleNavigate}
              />
            </>
          )}
          <button
            type="button"
            onClick={() => setIsAccentOpen((current) => !current)}
            aria-expanded={isAccentOpen}
            aria-keyshortcuts={shortcuts.accent}
            className="flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-left text-[14px] font-semibold leading-none text-grey-50 transition-colors duration-200 hover:bg-white/[0.07] hover:text-white"
          >
            <Palette className="size-[17px] shrink-0 text-grey-100" strokeWidth={1.9} />
            <span className="min-w-0 flex-1 truncate">{t("navigation.accentColor")}</span>
            <span className="flex shrink-0 items-center gap-2">
              <ShortcutBadge label={shortcuts.accent} />
              <span
                aria-hidden="true"
                className="size-4 rounded-full border border-white/20"
                style={{ backgroundColor: selectedAccentOption.hex }}
              />
              <ChevronRight
                className={cx("size-4 text-grey-100 transition-transform duration-200", isAccentOpen && "rotate-90")}
                strokeWidth={1.9}
              />
            </span>
          </button>

          {isAccentOpen ? (
            <div className="grid grid-cols-4 gap-2 px-3 pb-3 pt-1">
              {ACCENT_OPTIONS.map((option) => {
                const isSelected = option.id === selectedAccent
                const label = t(`navigation.accentColors.${option.id}`)

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-label={label}
                    title={label}
                    onClick={() => setSelectedAccent(option.id)}
                    className={cx(
                      "grid h-11 place-items-center rounded-[12px] border transition-all duration-200 hover:-translate-y-0.5",
                      isSelected ? "border-white/35 bg-white/[0.08]" : "border-white/10 bg-white/[0.03]"
                    )}
                  >
                    <span
                      className="grid size-7 place-items-center rounded-full shadow-[0_8px_18px_rgba(0,0,0,0.22)]"
                      style={{ backgroundColor: option.hex }}
                    >
                      {isSelected ? (
                        <Check
                          className={cx("size-4", option.id === "gold" ? "text-black-50" : "text-white")}
                          strokeWidth={2.4}
                        />
                      ) : null}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : null}

          <div className="mt-1 flex items-center gap-3 rounded-[10px] px-3 py-2 text-[14px] font-semibold leading-none text-grey-50">
            <Globe2 className="size-[17px] shrink-0 text-grey-100" strokeWidth={1.9} />
            <span className="min-w-0 flex-1 truncate">{t("navigation.language")}</span>
            <ShortcutBadge label={shortcuts.language} />
          </div>
          <div className="grid grid-cols-2 gap-2 px-3 pb-3">
            {(["ru", "en"] as const).map((option) => {
              const isSelected = option === locale

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleLanguageChange(option)}
                  aria-pressed={isSelected}
                  className={cx(
                    "h-9 rounded-[10px] border text-[12px] font-bold uppercase tracking-[0.12em] transition-colors duration-200",
                    isSelected
                      ? "border-primary bg-primary text-black-50"
                      : "border-white/10 bg-white/[0.03] text-grey-50 hover:border-white/25 hover:bg-white/[0.07] hover:text-white"
                  )}
                >
                  {t(`navigation.languages.${option}`)}
                </button>
              )
            })}
          </div>

          <div className="my-2 h-px bg-white/10" />

          <MenuLink
            icon={Heart}
            label={t("navigation.favorites")}
            to="/favorites"
            shortcut={shortcuts.favorites}
            onNavigate={handleNavigate}
          />
          <MenuLink
            icon={Columns2}
            label={t("navigation.compare")}
            to="/compare"
            shortcut={shortcuts.compare}
            onNavigate={handleNavigate}
          />

          <div
            className="relative"
            onMouseEnter={() => setIsSupportOpen(true)}
            onMouseLeave={() => !mobile && setIsSupportOpen(false)}
          >
            <button
              type="button"
              onClick={() => setIsSupportOpen((current) => !current)}
              aria-keyshortcuts={shortcuts.support}
              className="flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-left text-[14px] font-semibold leading-none text-grey-50 transition-colors duration-200 hover:bg-white/[0.07] hover:text-white"
            >
              <HelpCircle className="size-[17px] shrink-0 text-grey-100" strokeWidth={1.9} />
              <span className="min-w-0 flex-1 truncate">{t("navigation.support")}</span>
              <ShortcutBadge label={shortcuts.support} />
              <ChevronRight className="size-4 shrink-0 text-grey-100" strokeWidth={1.9} />
            </button>
            {isSupportOpen ? <SupportPanel mobile={mobile} /> : null}
          </div>

          <div className="my-2 h-px bg-white/10" />

          {isGuest ? (
            <Link
              to="/login"
              onClick={handleNavigate}
              aria-keyshortcuts={shortcuts.signIn}
              className="flex h-10 w-full items-center gap-2 rounded-[10px] border border-primary/45 bg-primary px-3 text-[14px] font-semibold leading-none text-black-50 transition-colors duration-200 hover:bg-primary/90"
            >
              <LogIn className="size-[17px] text-black-50" strokeWidth={1.9} />
              <span className="min-w-0 flex-1 truncate">{t("navigation.signIn")}</span>
              <span className="shrink-0 rounded-[7px] border border-black/10 bg-black/10 px-1.5 py-1 text-[10px] font-semibold leading-none text-black-50">
                {shortcuts.signIn}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-keyshortcuts={shortcuts.signOut}
              className="flex h-10 w-full items-center gap-2 rounded-[10px] border border-white/15 bg-white/[0.04] px-3 text-[14px] font-semibold leading-none text-grey-50 transition-colors duration-200 hover:border-primary/50 hover:bg-primary/15 hover:text-white"
            >
              <LogOut className="size-[17px] text-grey-100" strokeWidth={1.9} />
              <span className="min-w-0 flex-1 truncate">{t("navigation.signOut")}</span>
              <ShortcutBadge label={shortcuts.signOut} />
            </button>
          )}
        </div>
      ) : null}
    </div>
  )
}
