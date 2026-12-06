import type { ReactNode } from "react"
import { BadgeCheck } from "lucide-react"

import { VividGround, type PhotoKey } from "@/components/Glass"
import { causes } from "@/data/causes"
import type { CharityDetail, CharityFinancials } from "@/lib/db"
import { glassChip } from "@/lib/glass"
import { compactUsd, type SpendPart } from "@/lib/money"
import { cn } from "@/lib/utils"

const causeById = Object.fromEntries(causes.map((c) => [c.id, c])) as Record<string, (typeof causes)[number]>

/** The photograph for a cause (falls back to the soft leaves). */
export function causePhoto(cause?: string): PhotoKey {
  return ((cause && causeById[cause]?.photo) ?? "backdrop") as PhotoKey
}

/**
 * The charity page's opening screen: the cause's photograph on the vivid
 * ground, and one thick glass slab carrying the single figure that matters.
 * Everything below it stays on solid paper.
 */
export function GlassHero({
  charity,
  year,
  parts,
  hasPrefs,
  hasPrograms,
}: {
  charity: CharityDetail
  year?: CharityFinancials
  parts: SpendPart[] | null
  hasPrefs: boolean
  hasPrograms: boolean
}) {
  const back = hasPrefs ? "/for-you" : "/explore"
  const meta = [
    charity.causes.map((c) => causeById[c]?.label).filter(Boolean).join(", "),
    charity.place,
    charity.annualBudgetUsd != null ? `${compactUsd(charity.annualBudgetUsd)} a year` : null,
  ].filter(Boolean)
  const contents: [string, string][] = [
    ["Where the money went", "#money"],
    [hasPrefs ? "Why it matched you" : "How it fits you", "#match"],
    ["Where the figures come from", "#sources"],
    ...(hasPrograms ? ([["Programs", "#programs"]] as [string, string][]) : []),
  ]

  return (
    <section aria-labelledby="charity-name" className="vivid-hero relative isolate overflow-hidden text-paper">
      <VividGround id="page-backdrop" photo={causePhoto(charity.causes[0])} fade="long" />

      <div className="mx-auto grid max-w-[76rem] grid-cols-[minmax(0,1fr)] items-center gap-10 px-4 pt-[calc(var(--topbar)+1.5rem)] pb-32 sm:px-6 md:pt-[calc(var(--topbar)+2.5rem)] md:pb-40 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-16 lg:px-10 lg:pt-[calc(var(--topbar)+3.5rem)] lg:pb-44">
        <div>
          <nav aria-label="Breadcrumb" className="text-sm text-paper/70">
            <a href={back} className="text-paper/85 underline decoration-paper/30 hover:decoration-paper">
              {hasPrefs ? "For you" : "Explore"}
            </a>
            <span aria-hidden className="px-2 text-paper/40">/</span>
            <span aria-current="page">{charity.name}</span>
          </nav>

          <h1 id="charity-name" className="mt-5 text-[2.375rem] leading-[1.02] font-bold tracking-[-0.03em] text-balance sm:text-[3.25rem]">
            {charity.name}
          </h1>
          <p className="mt-3 text-[0.9375rem] text-paper/75">{meta.join("  ·  ")}</p>

          {charity.description ? (
            <p className="mt-6 max-w-[52ch] font-serif text-[1.0625rem] leading-[1.6] text-paper/85">{charity.description}</p>
          ) : null}

          <nav aria-label="On this page" className="mt-8">
            <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 whitespace-nowrap [scrollbar-width:none]">
              {contents.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className={glassChip}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <CharitySlab charity={charity} year={year} parts={parts} />
      </div>
    </section>
  )
}

function CharitySlab({ charity, year, parts }: { charity: CharityDetail; year?: CharityFinancials; parts: SpendPart[] | null }) {
  const cents = parts?.find((p) => p.key === "programs")?.cents ?? null
  const score = charity.transparencyScore ?? null
  const footer = (
    <>
      {charity.isPartner ? (
        <span className="inline-flex items-center gap-1.5 font-semibold text-paper">
          <BadgeCheck className="size-4" strokeWidth={2} aria-hidden />
          Vetted partner
        </span>
      ) : null}
      {charity.isPartner && cents != null && score != null ? <span aria-hidden className="text-paper/40">·</span> : null}
      {cents != null && score != null ? (
        <span className="figures">
          Transparency <strong className="font-semibold text-paper">{score}/100</strong>
        </span>
      ) : null}
    </>
  )
  // The headline figure: cents to programs when the statement breaks it out,
  // otherwise the transparency score.
  if (cents != null) {
    return (
      <FigureSlab
        label={`Of every $1.00 spent${year ? ` in ${year.fiscalYear}` : ""}`}
        value={cents}
        unit="¢"
        spoken={`${cents} cents`}
        sub="went straight to programs"
        ruler={{ value: cents, ends: ["0¢", "$1"] }}
        footer={footer}
      />
    )
  }
  if (score != null) {
    return <FigureSlab label="Transparency score" value={score} sub="out of 100" ruler={{ value: score, ends: ["0", "100"] }} footer={footer} />
  }
  return <FigureSlab label="Where the money goes" sub="Figures arrive once a statement is on file." footer={footer} />
}

/**
 * Thick glass with one headline figure: a small label, the figure huge and
 * thin, a line under it, an optional 0-100 tick ruler and a footer row.
 */
export function FigureSlab({
  label,
  value,
  unit,
  spoken,
  sub,
  ruler,
  footer,
  className,
}: {
  label: string
  value?: number | string | null
  unit?: string
  /** How a screen reader should say the figure (defaults to the value). */
  spoken?: string
  sub: ReactNode
  ruler?: { value: number; ends: [string, string] | string[] }
  footer?: ReactNode
  className?: string
}) {
  const hasValue = value != null && value !== ""
  return (
    <figure data-money className={cn("glass-slab mx-auto w-full max-w-[23rem] lg:mx-0", className)}>
      <p className="text-center text-[0.8125rem] font-medium tracking-[0.01em] text-paper/80">{label}</p>
      {hasValue ? (
        <p className="figures glass-figure mt-3 text-center" aria-label={`${spoken ?? value}`}>
          {value}
          {unit ? <span className="glass-unit">{unit}</span> : null}
        </p>
      ) : null}
      <p className={cn("text-center text-[0.9375rem] text-paper/85", hasValue ? "mt-1" : "py-8")}>{sub}</p>
      {ruler ? <TickRuler value={ruler.value} ends={ruler.ends} /> : null}
      {footer ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-paper/15 pt-4 text-[0.8125rem] text-paper/80">
          {footer}
        </div>
      ) : null}
    </figure>
  )
}

/** A fine tick scale from 0 to 100 with the value marked, like a dial's edge. */
function TickRuler({ value, ends }: { value: number; ends: string[] }) {
  const ticks = Array.from({ length: 51 }, (_, i) => i * 2)
  const at = Math.max(0, Math.min(100, value))
  return (
    <div aria-hidden className="mt-7">
      <div className="relative flex h-9 items-end justify-between">
        {ticks.map((t) => (
          <span
            key={t}
            className={cn("w-px rounded-full", t % 10 === 0 ? "h-4" : "h-2.5", t <= at ? "bg-paper/85" : "bg-paper/30")}
          />
        ))}
        <span className="glass-marker absolute bottom-0" style={{ left: `${at}%` }} />
      </div>
      <div className="figures mt-2 flex justify-between text-[0.6875rem] text-paper/60">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  )
}
