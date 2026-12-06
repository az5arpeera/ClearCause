import type { ReactNode } from "react"

import { SiteFooter } from "@/components/SiteFooter"
import { SiteHeader } from "@/components/SiteHeader"
import { photos, photoUrl } from "@/data/sample-landing"
import { cn } from "@/lib/utils"

export type PhotoKey = keyof typeof photos

/**
 * The vivid ground every page opens on: a photograph under a deep forest
 * wash with a lagoon glow, a little film grain, and (in a band) an eased fade
 * into the paper below so it never ends on a hard edge. The colours live in
 * `.vivid-hero` in index.css. Put it inside an element with `vivid-hero`.
 *
 * `fade`: "long" for heroes with a slab (charity page), "short" for page
 * title bands, "none" for full-page grounds.
 */
export function VividGround({
  photo = "backdrop",
  id,
  fade = "short",
  className,
}: {
  photo?: PhotoKey
  id?: string
  fade?: "long" | "short" | "none"
  className?: string
}) {
  const p = photos[photo] ?? photos.backdrop
  return (
    <div
      id={id}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        fade !== "none" && "vivid-ground",
        fade === "short" && "vivid-ground-short",
        className,
      )}
    >
      <img
        src={photoUrl(p.src, 2000, 1100)}
        alt=""
        className="absolute inset-0 size-full scale-105 object-cover blur-[3px] saturate-[1.15]"
      />
      <div className="vivid-wash absolute inset-0" />
      <div className="vivid-grain absolute inset-0" />
    </div>
  )
}

/** The whole-page vivid ground for short form pages (quiz, sign in). */
export function PageBackdrop({ photo }: { photo?: PhotoKey } = {}) {
  return (
    <div aria-hidden className="vivid-hero pointer-events-none fixed inset-0 -z-10">
      <VividGround id="page-backdrop" photo={photo} fade="none" />
    </div>
  )
}

/**
 * Header + vivid title band + page body: the top of every app page.
 * `band` pages open on a vivid band that fades into the paper body;
 * `full` pages (forms) sit on the vivid ground the whole way down.
 * `aside` puts a glass slab beside the title (one headline figure).
 */
export function PageFrame({
  title,
  intro,
  backdrop = "band",
  width = "wide",
  children,
  below,
  aside,
  photo,
}: {
  title: ReactNode
  intro?: ReactNode
  backdrop?: "band" | "full"
  width?: "wide" | "narrow"
  /** Sits right under the intro, on the vivid band (e.g. glass chips). */
  below?: ReactNode
  /** A glass slab beside the title, on wide band pages. */
  aside?: ReactNode
  photo?: PhotoKey
  children: ReactNode
}) {
  const widthClass = width === "wide" ? "max-w-[76rem]" : "max-w-3xl"
  const heading = (
    <>
      <h1 className="text-[2.25rem] leading-[1.04] font-bold tracking-[-0.03em] text-balance text-paper sm:text-[3rem]">{title}</h1>
      {intro ? <p className="mt-4 max-w-[58ch] font-serif text-lg leading-[1.6] text-paper/85">{intro}</p> : null}
      {below ? <div className="mt-7">{below}</div> : null}
    </>
  )

  return (
    <div className="relative isolate min-h-svh overflow-x-clip bg-paper text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:bg-paper focus:px-3 focus:py-2">
        Skip to content
      </a>
      {backdrop === "full" ? <PageBackdrop photo={photo} /> : null}
      <SiteHeader />
      {backdrop === "band" ? (
        <>
          <section className="vivid-hero relative isolate overflow-hidden">
            <VividGround id="page-backdrop" photo={photo} fade="short" />
            <div
              className={cn(
                "mx-auto grid grid-cols-[minmax(0,1fr)] items-center gap-10 px-4 pt-[calc(var(--topbar)+1.5rem)] pb-24 sm:px-6 md:pt-[calc(var(--topbar)+2.5rem)] md:pb-28 lg:px-10 lg:pt-[calc(var(--topbar)+3rem)] lg:pb-32",
                widthClass,
                aside && "lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-16",
              )}
            >
              <div>{heading}</div>
              {aside}
            </div>
          </section>
          <main id="main" className={cn("mx-auto px-4 pb-24 sm:px-6 lg:px-10", widthClass)}>
            {children}
          </main>
        </>
      ) : (
        <main id="main" className={cn("mx-auto px-4 pt-[calc(var(--topbar)+2rem)] pb-24 sm:px-6 lg:px-10", widthClass)}>
          {heading}
          {children}
        </main>
      )}
      <SiteFooter />
    </div>
  )
}
