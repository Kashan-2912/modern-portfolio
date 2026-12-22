"use client"

import Link from "next/link"
import { useState } from "react"

import { trackEvent } from "@/lib/events"

import {
  calculateEditorCosts,
  type EditorProviderId,
} from "./pricing"

const usd = (n: number) =>
  "$" +
  n.toLocaleString("en-US", {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })

type WorkloadPriority = "async" | "riverside" | "descript" | "cheapest"

const WORKLOAD_PRIORITIES: ReadonlyArray<{
  id: WorkloadPriority
  label: string
  sublabel: string
  badge: string
}> = [
  {
    id: "async",
    label: "Chat AI + Studio",
    sublabel: "Async (Podcastle)",
    badge: "Best overall pick",
  },
  {
    id: "riverside",
    label: "Remote 4K guests",
    sublabel: "Local multitrack",
    badge: "Best for interviews",
  },
  {
    id: "descript",
    label: "Script timeline",
    sublabel: "Document editing",
    badge: "Baseline comparison",
  },
  {
    id: "cheapest",
    label: "Lowest price",
    sublabel: "Tightest budget",
    badge: "Lowest estimated cost",
  },
]

const PROVIDER_NOTES: Record<EditorProviderId, string> = {
  async:
    "Combines chat-based AI video editing, 4K Podcast Studio (up to 10 guests), Magic Dust cleanup, and voice cloning in one browser suite.",
  descript:
    "Deep document-style transcript editing with built-in SquadCast, metered per seat by monthly media hours and AI credits.",
  riverside:
    "Records uncompressed local 4K video and 48kHz audio per guest with Magic Clips and transcript trimming.",
  capcut:
    "Fast short-form social timeline with animated captions, templates, and 4K exports for TikTok, Reels, and Shorts.",
  veed:
    "Browser-first marketing video editor built around quick subtitles, translation, and team brand kits.",
}

const HOUR_PRESETS = [2, 5, 10, 20, 40] as const
const SEAT_PRESETS = [1, 2, 3, 5] as const

const field =
  "mt-1 block w-full rounded-lg border border-edge bg-background px-3 py-2 text-lg tabular-nums focus-visible:outline-2 focus-visible:outline-orange-500"
const choice =
  "min-h-11 rounded-lg border border-edge px-2 py-2 text-sm hover:border-orange-400 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-orange-500"

function validWhole(value: string, min: number, max: number) {
  return /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max
}

export function EditorCostCalculator() {
  const [hoursInput, setHoursInput] = useState("10")
  const [seats, setSeats] = useState<number>(1)
  const [annual, setAnnual] = useState<boolean>(true)
  const [priority, setPriority] = useState<WorkloadPriority>("async")
  const [manualId, setManualId] = useState<EditorProviderId | null>(null)

  const hoursOk = validWhole(hoursInput, 1, 100)
  const estimate = calculateEditorCosts(
    hoursOk ? Number(hoursInput) : 10,
    seats,
    annual
  )

  const recommendedId: EditorProviderId =
    priority === "cheapest" ? estimate.cheapest.id : priority
  const activeId = manualId ?? recommendedId
  const activeRow =
    estimate.rows.find((r) => r.id === activeId) ?? estimate.cheapest

  const priorityMeta =
    WORKLOAD_PRIORITIES.find((p) => p.id === priority) ?? WORKLOAD_PRIORITIES[0]
  const activeBadge = manualId ? "Selected tool quote" : priorityMeta.badge

  const monthlySavingsVsDescript =
    Math.round((estimate.descript.monthlyRate - activeRow.monthlyRate) * 100) /
    100
  const yearlySavingsVsDescript =
    Math.round(monthlySavingsVsDescript * 12 * 100) / 100

  function track() {
    trackEvent({
      name: "calculator_interact",
      properties: { calculator: "ai-podcast-video-editor" },
    })
  }

  function reset() {
    setHoursInput("10")
    setSeats(1)
    setAnnual(true)
    setPriority("async")
    setManualId(null)
  }

  return (
    <div className="space-y-6">
      <div className="grid overflow-hidden rounded-2xl border border-edge md:grid-cols-[1.15fr_1fr]">
        <div
          className="min-w-0 space-y-4 p-4 sm:space-y-5 sm:p-5"
          onBlur={(e) => {
            if (e.target.tagName === "INPUT") track()
          }}
        >
          <div>
            <label className="font-medium">
              Monthly recorded or edited hours
              <input
                type="text"
                inputMode="numeric"
                className={field}
                value={hoursInput}
                onChange={(e) =>
                  setHoursInput(e.target.value.replaceAll(",", ""))
                }
                aria-invalid={!hoursOk}
              />
            </label>
            {!hoursOk && (
              <p role="alert" className="mt-1 text-sm text-red-500">
                Enter a whole number from 1 to 100 hours per month.
              </p>
            )}
            <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {HOUR_PRESETS.map((h) => (
                <button
                  type="button"
                  key={h}
                  className={`${choice} whitespace-nowrap px-1.5 text-xs sm:text-sm`}
                  aria-pressed={Number(hoursInput) === h}
                  onClick={() => {
                    setHoursInput(String(h))
                    track()
                  }}
                >
                  {h} hrs
                </button>
              ))}
            </div>
          </div>

          <fieldset>
            <legend className="mb-1.5 font-medium">
              Editor seats on your team
            </legend>
            <div className="grid grid-cols-4 gap-1.5">
              {SEAT_PRESETS.map((n) => (
                <button
                  type="button"
                  key={n}
                  className={choice}
                  aria-pressed={seats === n}
                  onClick={() => {
                    setSeats(n)
                    track()
                  }}
                >
                  {n} {n === 1 ? "seat" : "seats"}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Descript and VEED charge per editor seat, so multi-person teams
              multiply bills quickly.
            </p>
          </fieldset>

          <fieldset>
            <legend className="mb-1.5 font-medium">Workflow priority</legend>
            <div className="grid grid-cols-2 gap-1.5">
              {WORKLOAD_PRIORITIES.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`${choice} text-left`}
                  aria-pressed={!manualId && priority === item.id}
                  onClick={() => {
                    setPriority(item.id)
                    setManualId(null)
                    track()
                  }}
                >
                  <span className="block font-medium">{item.label}</span>
                  <span className="block text-xs opacity-75">
                    {item.sublabel}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <button
            type="button"
            className="min-h-11 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
            onClick={reset}
          >
            Reset example
          </button>
        </div>

        <section className="flex flex-col gap-5 bg-zinc-950 p-5 text-white sm:p-6">
          <div
            role="group"
            aria-label="Billing period"
            className="grid grid-cols-2 rounded-full bg-zinc-800 p-1"
          >
            {(
              [
                ["Pay yearly", true],
                ["Pay monthly", false],
              ] as const
            ).map(([label, isAnnual]) => (
              <button
                key={label}
                type="button"
                aria-pressed={annual === isAnnual}
                className="min-h-11 rounded-full py-2 text-sm font-medium aria-pressed:bg-white aria-pressed:text-black"
                onClick={() => {
                  setAnnual(isAnnual)
                  track()
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div aria-live="polite" aria-atomic="true" className="space-y-4">
            {!hoursOk ? (
              <p>Check your hours to see 2027 editor costs.</p>
            ) : (
              <>
                <div>
                  <p className="text-xs font-medium tracking-wider text-orange-300 uppercase">
                    {activeBadge}
                  </p>
                  <h2 className="mt-1 text-lg font-medium text-white">
                    {activeRow.name}
                  </h2>
                  <p className="mt-1.5">
                    <strong className="text-4xl tracking-tight">
                      {usd(activeRow.monthlyRate)}
                    </strong>{" "}
                    <span className="text-sm text-zinc-300">per month</span>
                  </p>
                  <p className="mt-1 text-sm text-zinc-300">
                    {usd(activeRow.annualTotal)} / year ({activeRow.planName})
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {PROVIDER_NOTES[activeRow.id]}
                  </p>
                </div>

                <div className="space-y-1.5 border-t border-zinc-800 pt-4 text-sm">
                  <div className="flex justify-between gap-2 text-zinc-300">
                    <span>Monthly workload</span>
                    <span className="tabular-nums text-white">
                      {estimate.hoursPerMonth} hrs · {estimate.seats}{" "}
                      {estimate.seats === 1 ? "seat" : "seats"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-zinc-300">
                    <span>Export ceiling</span>
                    <span className="text-white">{activeRow.exportSpec}</span>
                  </div>
                  <div className="flex justify-between gap-2 text-zinc-300">
                    <span>Cost per media hour</span>
                    <span className="tabular-nums text-orange-300">
                      {usd(activeRow.monthlyRate / estimate.hoursPerMonth)}/hr
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3 text-sm text-zinc-200">
                  {activeRow.id === "descript" ? (
                    <p>
                      Descript is the comparison baseline at{" "}
                      <strong className="text-white">
                        {usd(estimate.descript.monthlyRate)}/mo
                      </strong>
                      . Switching to {estimate.cheapest.name} saves up to{" "}
                      <strong className="text-orange-300">
                        {usd(estimate.savingsVsDescript)}/mo (
                        {estimate.savingsPercent}%)
                      </strong>
                      .
                    </p>
                  ) : monthlySavingsVsDescript > 0 ? (
                    <p>
                      Saves{" "}
                      <strong className="text-orange-300">
                        {usd(monthlySavingsVsDescript)}/mo
                      </strong>{" "}
                      ({usd(yearlySavingsVsDescript)}/year) vs Descript (
                      {usd(estimate.descript.monthlyRate)}/mo).
                    </p>
                  ) : monthlySavingsVsDescript < 0 ? (
                    <p>
                      Costs{" "}
                      <strong className="text-white">
                        {usd(Math.abs(monthlySavingsVsDescript))}/mo more
                      </strong>{" "}
                      than Descript ({usd(estimate.descript.monthlyRate)}/mo).
                    </p>
                  ) : (
                    <p>
                      Matches Descript ({usd(estimate.descript.monthlyRate)}/mo)
                      for this workload.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      {hoursOk && (
        <>
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">
              Compare 5 video &amp; podcast editors ({estimate.hoursPerMonth}{" "}
              hrs/mo, {estimate.seats} {estimate.seats === 1 ? "seat" : "seats"}
              )
            </h2>
            <p className="text-sm text-muted-foreground">
              Click any tool row to inspect its quote above. Showing{" "}
              {annual ? "annual billing (monthly equivalent)" : "month-to-month"}{" "}
              published 2027 rates.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-right text-sm tabular-nums">
                <thead className="text-muted-foreground">
                  <tr>
                    <th className="py-2 text-left">Platform &amp; Tier</th>
                    <th className="px-2 py-2 text-left">Export &amp; Limit</th>
                    <th className="px-2 py-2">USD / mo</th>
                    <th className="px-2 py-2">USD / year</th>
                    <th className="py-2 pl-2">vs Descript</th>
                  </tr>
                </thead>
                <tbody>
                  {estimate.rows.map((row) => {
                    const diff =
                      Math.round(
                        (row.monthlyRate - estimate.descript.monthlyRate) * 100
                      ) / 100
                    const isSelected = row.id === activeRow.id
                    return (
                      <tr
                        key={row.id}
                        onClick={() => {
                          setManualId(row.id)
                          track()
                        }}
                        className={
                          isSelected
                            ? "cursor-pointer border-t border-edge bg-orange-500/8 font-semibold transition-colors"
                            : "cursor-pointer border-t border-edge transition-colors hover:bg-muted/40"
                        }
                      >
                        <th scope="row" className="py-3 pl-2 text-left">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setManualId(row.id)
                              track()
                            }}
                            className="text-left focus-visible:outline-2 focus-visible:outline-orange-500"
                          >
                            <span className="inline-flex items-center gap-2">
                              <span>{row.name}</span>
                              {isSelected && (
                                <span className="rounded-full bg-orange-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-orange-500">
                                  Active
                                </span>
                              )}
                            </span>
                            <span className="block text-xs font-normal text-muted-foreground">
                              {row.planName}
                            </span>
                          </button>
                        </th>
                        <td className="px-2 py-3 text-left font-normal">
                          <span className="block">{row.exportSpec}</span>
                          <span className="block text-xs text-muted-foreground">
                            {row.meteringNote}
                          </span>
                        </td>
                        <td className="px-2 py-3">{usd(row.monthlyRate)}</td>
                        <td className="px-2 py-3">{usd(row.annualTotal)}</td>
                        <td className="py-3 pr-2 pl-2">
                          {row.id === "descript"
                            ? "Baseline"
                            : diff === 0
                              ? "Same"
                              : diff < 0
                                ? `${usd(Math.abs(diff))} less`
                                : `${usd(diff)} more`}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Want a $0/month local option with no cloud caps? DaVinci Resolve
              Free (video) and Audacity + Whisper (audio) cost $0 forever.
            </p>
          </section>

          <div className="space-y-3 pt-2 text-center">
            <p className="mx-auto max-w-lg text-sm text-muted-foreground">
              Compare recording quality, AI voice cleanup, and free desktop
              alternatives in our full 2027 creator breakdowns.
            </p>
            <div className="flex flex-col items-center gap-3">
              <Link
                href="/blog/best-descript-alternatives"
                className="cta-glow-pill not-prose focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
              >
                <span aria-hidden="true" className="cta-glow-pill-halo" />
                <span aria-hidden="true" className="cta-glow-pill-arc" />
                <span className="cta-glow-pill-inner px-5 py-3 font-mono text-sm font-medium">
                  Read Best Descript Alternatives (2027)
                  <span aria-hidden="true" className="ml-1.5">
                    →
                  </span>
                </span>
              </Link>
              <Link
                href="/blog/best-riverside-alternatives"
                className="text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
              >
                Or compare Best Riverside Alternatives &amp; Async vs Descript →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
