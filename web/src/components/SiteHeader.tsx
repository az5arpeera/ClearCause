import { useEffect, useRef, useState } from "react"
import { Menu, X } from "lucide-react"

import { AuthControl } from "@/components/AuthControl"
import { Logo } from "@/components/Logo"
import { useLiquidGlass } from "@/lib/liquid-glass"
import { hasCompletedQuiz } from "@/lib/preferences"

export type NavLink = { label: string; href: string }

/** Every page shares these links. */
const appLinks: NavLink[] = [
  { label: "Explore", href: "/explore" },
  { label: "For You", href: "/for-you" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]

/**
 * The top bar: a floating capsule of forest glass, inset from the edges so
 * the page's vivid ground shows around and through it. The links sit in one
 * recessed track with a glass bead on the current page. On phones the links
 * fold into a menu sheet. It takes no height of its own: every page leaves
 * `--topbar` of room at its top (see index.css).
 */
export function SiteHeader({
  links = appLinks,
  primary,
}: {
  links?: NavLink[]
  primary?: NavLink | null
  /** Kept for older callers; phones now use the menu sheet. */
  mobileRow?: boolean
}) {
  useLiquidGlass()
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  // Until the donor has taken the one-time quiz, it's the page's main action.
  const main = primary !== undefined ? primary : hasCompletedQuiz() ? null : { label: "Take the quiz", href: "/quiz" }
  const path = typeof window === "undefined" ? "" : window.location.pathname.replace(/\/+$/, "") || "/"
  const isCurrent = (href: string) => !href.startsWith("#") && href === path

  // Escape closes the sheet and hands focus back to the button.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-40 h-0">
      <div className="absolute inset-x-0 top-0 px-3 pt-3 sm:px-4 lg:px-6">
        <div
          className="lg lg-forest lg-text topbar mx-auto flex h-14 max-w-[80rem] items-center gap-3 rounded-[18px] pr-2 pl-3.5 sm:gap-6 sm:pl-4"
          data-refract="0.8"
          data-refract-bezel="14"
        >
          <Logo className="h-14" />

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="topbar-track flex items-center gap-0.5 rounded-[13px] p-1">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} aria-current={isCurrent(l.href) ? "page" : undefined} className="topbar-link">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            {main && !isCurrent(main.href) ? (
              <a href={main.href} className="topbar-cta hidden sm:inline-flex">
                {main.label}
              </a>
            ) : null}
            <AuthControl />
            <button
              ref={menuButton}
              type="button"
              className="topbar-menu md:hidden"
              aria-expanded={open}
              aria-controls="topbar-sheet"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>

        {open ? (
          <nav
            id="topbar-sheet"
            aria-label="Primary"
            className="lg lg-forest lg-text topbar topbar-sheet mx-auto mt-2 max-w-[80rem] rounded-[18px] p-2 md:hidden"
          >
            <ul className="grid gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} aria-current={isCurrent(l.href) ? "page" : undefined} className="topbar-link w-full justify-start">
                    {l.label}
                  </a>
                </li>
              ))}
              {main && !isCurrent(main.href) ? (
                <li className="pt-1">
                  <a href={main.href} className="topbar-cta w-full justify-center">
                    {main.label}
                  </a>
                </li>
              ) : null}
            </ul>
          </nav>
        ) : null}
      </div>
    </header>
  )
}
