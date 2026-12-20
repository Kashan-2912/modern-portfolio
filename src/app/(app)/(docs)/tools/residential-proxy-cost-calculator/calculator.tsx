"use client"

import Link from "next/link"
import { useState } from "react"

import { trackEvent } from "@/lib/events"

import {
  type BillingMode,
  calculateProxyCosts,
  estimateGbFromRequests,
  type ProxyQuoteRow,
} from "./pricing"

const fmt = (n: number) => n.toLocaleString("en-US")
const usd = (n: number) =>
  "$" +
  n.toLocaleString("en-US", {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })

type WorkloadGoal = "balance" | "hardened" | "rollover" | "cheapest"
type ProviderId = ProxyQuoteRow["id"]

const WORKLOAD_GOALS: ReadonlyArray<{
  id: WorkloadGoal
  label: string
  sublabel: string
  badge: string
}> = [
  {
    id: "balance",
    label: "Mid-market balance",
    sublabel: "115M+ IPs, no KYC",
    badge: "Best mid-market pick",
  },
  {
    id: "hardened",
    label: "Hardened anti-bot",
    sublabel: "175M+ IPs, tough sites",
    badge: "Best for hardened targets",
  },
  {
    id: "rollover",
    label: "Never expires",
    sublabel: "Bursty / irregular jobs",
    badge: "Best non-expiring PAYG",
  },
  {
    id: "cheapest",
    label: "Lowest raw price",
    sublabel: "Forgiving targets",
    badge: "Lowest estimated cost",
  },
]

const PROVIDER_NOTES: Record<ProviderId, string> = {
  decodo:
    "115M+ residential IPs with instant self-serve billing and strong mid-market per-GB value.",
  oxylabs:
    "175M+ residential IPs engineered for hardened e-commerce, SERP, and revenue-critical crawls.",
  iproyal:
    "64M+ residential IPs where unused traffic never expires across irregular or seasonal months.",
  webshare:
    "80M+ budget residential pool delivering the lowest raw per-GB spend on forgiving targets.",
  brightdata:
    "Enterprise proxy baseline with strict KYC review and broad compliance tooling.",
}

const PAYLOAD_PRESETS = [
  { label: "JSON / API", kb: 150, note: "~150 KB/req" },
  { label: "HTML Page", kb: 500, note: "~500 KB/req" },
  { label: "Headless JS", kb: 2200, note: "~2.2 MB/req" },
] as const

const GB_PRESETS = [5, 10, 50, 100, 500] as const
const RETRY_PRESETS = [0, 15, 30, 50] as const

const field =
  "mt-1 block w-full rounded-lg border border-edge bg-background px-3 py-2 text-lg tabular-nums focus-visible:outline-2 focus-visible:outline-orange-500"
const choice =
  "min-h-11 rounded-lg border border-edge px-2 py-2 text-sm hover:border-orange-400 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-orange-500"

function validNumber(value: string, min: number, max: number) {
  return /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max
}

function getRecommendedId(
  goal: WorkloadGoal,
  cheapestId: ProviderId
): ProviderId {
  if (goal === "balance") return "decodo"
  if (goal === "hardened") return "oxylabs"
  if (goal === "rollover") return "iproyal"
  return cheapestId
}

export function ResidentialProxyCalculator() {
  const [inputMode, setInputMode] = useState<"gb" | "requests">("gb")
  const [gbInput, setGbInput] = useState("100")
  const [requestsInput, setRequestsInput] = useState("100000")
  const [payloadKb, setPayloadKb] = useState<number>(500)
  const [retryPercent, setRetryPercent] = useState<number>(15)
  const [billingMode, setBillingMode] = useState<BillingMode>("monthly")
  const [goal, setGoal] = useState<WorkloadGoal>("balance")
  const [manualProviderId, setManualProviderId] = useState<ProviderId | null>(
    null
  )

  const gbOk = inputMode !== "gb" || validNumber(gbInput, 1, 5000)
  const reqOk =
    inputMode !== "requests" || validNumber(requestsInput, 100, 50000000)
  const ready = gbOk && reqOk

  const baseGb =
    inputMode === "gb"
      ? Number(gbInput) || 1
      : estimateGbFromRequests(Number(requestsInput) || 1000, payloadKb)

  const estimate = calculateProxyCosts(baseGb, retryPercent, billingMode)
  const recommendedId = getRecommendedId(goal, estimate.cheapest.id)
  const activeProviderId = manualProviderId ?? recommendedId
  const activeRow =
    estimate.rows.find((r) => r.id === activeProviderId) ?? estimate.cheapest

  const activeGoalMeta =
    WORKLOAD_GOALS.find((g) => g.id === goal) ?? WORKLOAD_GOALS[0]
  const activeBadge = manualProviderId
    ? "Selected provider quote"
    : activeGoalMeta.badge

  const activeSavingsVsBrightData =
    Math.round(
      (estimate.brightData.totalCost - activeRow.totalCost) * 100
    ) / 100
  const activeSavingsPercent =
    estimate.brightData.totalCost > 0
      ? Math.round(
          (activeSavingsVsBrightData / estimate.brightData.totalCost) * 100
        )
      : 0

  const decodoRow = estimate.rows.find((r) => r.id === "decodo")
  const oxylabsRow = estimate.rows.find((r) => r.id === "oxylabs")

  const effectivePer1kPages =
    inputMode === "requests" && Number(requestsInput) > 0
      ? (activeRow.totalCost / Number(requestsInput)) * 1000
      : null

  function track() {
    trackEvent({
      name: "calculator_interact",
      properties: { calculator: "residential-proxy" },
    })
  }

  function reset() {
    setInputMode("gb")
    setGbInput("100")
    setRequestsInput("100000")
    setPayloadKb(500)
    setRetryPercent(15)
    setBillingMode("monthly")
    setGoal("balance")
    setManualProviderId(null)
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
          <fieldset>
            <legend className="mb-2 font-medium">
              How do you want to estimate?
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={choice}
                aria-pressed={inputMode === "gb"}
                onClick={() => {
                  setInputMode("gb")
                  track()
                }}
              >
                Direct GB / month
              </button>
              <button
                type="button"
                className={choice}
                aria-pressed={inputMode === "requests"}
                onClick={() => {
                  setInputMode("requests")
                  track()
                }}
              >
                Pages / requests
              </button>
            </div>
          </fieldset>

          {inputMode === "gb" ? (
            <div>
              <label className="font-medium">
                Monthly residential traffic (GB)
                <input
                  type="text"
                  inputMode="numeric"
                  className={field}
                  value={gbInput}
                  onChange={(e) =>
                    setGbInput(e.target.value.replaceAll(",", ""))
                  }
                  aria-invalid={!gbOk}
                />
              </label>
              {!gbOk && (
                <p role="alert" className="mt-1 text-sm text-red-500">
                  Enter a whole number from 1 to 5,000 GB.
                </p>
              )}
              <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                {GB_PRESETS.map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={`${choice} whitespace-nowrap px-1.5 text-xs sm:text-sm`}
                    aria-pressed={Number(gbInput) === n}
                    onClick={() => {
                      setGbInput(String(n))
                      track()
                    }}
                  >
                    {n} GB
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="font-medium">
                  Pages or API requests per month
                  <input
                    type="text"
                    inputMode="numeric"
                    className={field}
                    value={requestsInput}
                    onChange={(e) =>
                      setRequestsInput(e.target.value.replaceAll(",", ""))
                    }
                    aria-invalid={!reqOk}
                  />
                </label>
                {!reqOk && (
                  <p role="alert" className="mt-1 text-sm text-red-500">
                    Enter a whole number from 100 to 50,000,000.
                  </p>
                )}
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {[10000, 100000, 500000, 1000000].map((n) => (
                    <button
                      type="button"
                      key={n}
                      className={choice}
                      aria-pressed={Number(requestsInput) === n}
                      onClick={() => {
                        setRequestsInput(String(n))
                        track()
                      }}
                    >
                      {n >= 1000000 ? `${n / 1000000}M` : `${n / 1000}k`}
                    </button>
                  ))}
                </div>
              </div>
              <fieldset>
                <legend className="mb-1.5 text-sm font-medium">
                  Average page weight
                </legend>
                <div className="grid grid-cols-3 gap-1.5">
                  {PAYLOAD_PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset.label}
                      className={choice}
                      aria-pressed={payloadKb === preset.kb}
                      onClick={() => {
                        setPayloadKb(preset.kb)
                        track()
                      }}
                    >
                      <span className="block font-medium">{preset.label}</span>
                      <span className="block text-xs opacity-75">
                        {preset.note}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          <fieldset>
            <legend className="mb-1.5 font-medium">Workload priority</legend>
            <div className="grid grid-cols-2 gap-1.5">
              {WORKLOAD_GOALS.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`${choice} text-left`}
                  aria-pressed={!manualProviderId && goal === item.id}
                  onClick={() => {
                    setGoal(item.id)
                    setManualProviderId(null)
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

          <fieldset>
            <legend className="mb-1.5 font-medium">
              Retry &amp; anti-bot block overhead
            </legend>
            <div className="grid grid-cols-4 gap-1.5">
              {RETRY_PRESETS.map((pct) => (
                <button
                  type="button"
                  key={pct}
                  className={choice}
                  aria-pressed={retryPercent === pct}
                  onClick={() => {
                    setRetryPercent(pct)
                    track()
                  }}
                >
                  +{pct}%
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Blocked requests and Playwright retries still consume residential
              bandwidth. Hardened e-commerce sites often add 15% to 30%.
            </p>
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
            aria-label="Billing style"
            className="grid grid-cols-2 rounded-full bg-zinc-800 p-1"
          >
            {(
              [
                ["Monthly plan", "monthly"],
                ["Pay-as-you-go", "payg"],
              ] as const
            ).map(([label, mode]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={billingMode === mode}
                className="min-h-11 rounded-full py-2 text-sm font-medium aria-pressed:bg-white aria-pressed:text-black"
                onClick={() => {
                  setBillingMode(mode)
                  track()
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div aria-live="polite" aria-atomic="true" className="space-y-4">
            {!ready ? (
              <p>Check your numbers to calculate 2027 proxy costs.</p>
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
                      {usd(activeRow.totalCost)}
                    </strong>{" "}
                    <span className="text-sm text-zinc-300">
                      {billingMode === "payg" || activeRow.isPaygOnly
                        ? "one-time / PAYG"
                        : "per month"}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-zinc-300">
                    Effective{" "}
                    <strong className="text-white">
                      {usd(activeRow.effectiveRate)}/GB
                    </strong>{" "}
                    ({activeRow.planLabel})
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {PROVIDER_NOTES[activeRow.id]}
                  </p>
                </div>

                <div className="space-y-1.5 border-t border-zinc-800 pt-4 text-sm">
                  <div className="flex justify-between gap-2 text-zinc-300">
                    <span>Base traffic</span>
                    <span className="tabular-nums text-white">
                      {fmt(estimate.baseGb)} GB
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-zinc-300">
                    <span>Retry overhead (+{retryPercent}%)</span>
                    <span className="tabular-nums text-white">
                      +{fmt(estimate.retryGb)} GB
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-zinc-800 pt-2 font-medium">
                    <span>Billable residential volume</span>
                    <span className="tabular-nums text-orange-300">
                      {fmt(estimate.billableGb)} GB
                    </span>
                  </div>
                  {effectivePer1kPages !== null && (
                    <div className="flex justify-between gap-2 text-zinc-300">
                      <span>Est. cost per 1,000 pages</span>
                      <span className="tabular-nums text-white">
                        {usd(effectivePer1kPages)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3 text-sm text-zinc-200">
                  {activeRow.id === "brightdata" ? (
                    <p>
                      Bright Data is the enterprise baseline at{" "}
                      <strong className="text-white">
                        {usd(estimate.brightData.totalCost)}
                      </strong>
                      . Switching to {estimate.cheapest.name} cuts spend by up
                      to{" "}
                      <strong className="text-orange-300">
                        {usd(estimate.savingsVsBrightData)} (
                        {estimate.savingsPercent}%)
                      </strong>
                      .
                    </p>
                  ) : activeSavingsVsBrightData > 0 ? (
                    <p>
                      Saves{" "}
                      <strong className="text-orange-300">
                        {usd(activeSavingsVsBrightData)}
                      </strong>{" "}
                      ({activeSavingsPercent}%) vs Bright Data (
                      {usd(estimate.brightData.totalCost)}) at{" "}
                      {fmt(estimate.billableGb)} GB.
                    </p>
                  ) : activeSavingsVsBrightData < 0 ? (
                    <p>
                      Costs{" "}
                      <strong className="text-white">
                        {usd(Math.abs(activeSavingsVsBrightData))} more
                      </strong>{" "}
                      than Bright Data ({usd(estimate.brightData.totalCost)}) at{" "}
                      {fmt(estimate.billableGb)} GB.
                    </p>
                  ) : (
                    <p>
                      Matches Bright Data ({usd(estimate.brightData.totalCost)})
                      at {fmt(estimate.billableGb)} GB.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      {ready && (
        <>
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">
              Compare 5 residential proxy providers ({fmt(estimate.billableGb)}{" "}
              GB)
            </h2>
            <p className="text-sm text-muted-foreground">
              Click any provider row to inspect its quote above. Sorted from
              lowest to highest total invoice for{" "}
              {billingMode === "payg"
                ? "pay-as-you-go traffic"
                : "monthly subscription tiers"}{" "}
              using published 2027 self-serve pricing.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-right text-sm tabular-nums">
                <thead className="text-muted-foreground">
                  <tr>
                    <th className="py-2 text-left">Provider</th>
                    <th className="px-2 py-2 text-left">Pool &amp; KYC</th>
                    <th className="px-2 py-2 text-left">Rollover</th>
                    <th className="px-2 py-2">Effective / GB</th>
                    <th className="px-2 py-2">
                      {billingMode === "payg" ? "PAYG Total" : "USD / mo"}
                    </th>
                    <th className="py-2 pl-2">vs Bright Data</th>
                  </tr>
                </thead>
                <tbody>
                  {estimate.rows.map((row) => {
                    const diff = row.totalCost - estimate.brightData.totalCost
                    const isSelected = row.id === activeRow.id
                    return (
                      <tr
                        key={row.id}
                        onClick={() => {
                          setManualProviderId(row.id)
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
                              setManualProviderId(row.id)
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
                              {row.planLabel}
                            </span>
                          </button>
                        </th>
                        <td className="px-2 py-3 text-left font-normal">
                          <span className="block">{row.poolSize}</span>
                          <span className="block text-xs text-muted-foreground">
                            {row.kyc}
                          </span>
                        </td>
                        <td className="px-2 py-3 text-left font-normal text-muted-foreground">
                          {row.rollover}
                        </td>
                        <td className="px-2 py-3">{usd(row.effectiveRate)}</td>
                        <td className="px-2 py-3">{usd(row.totalCost)}</td>
                        <td className="py-3 pr-2 pl-2">
                          {row.id === "brightdata"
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

            {decodoRow && oxylabsRow && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Quick takeaway: At {fmt(estimate.billableGb)} GB, Decodo runs{" "}
                {usd(decodoRow.totalCost)} ({usd(decodoRow.effectiveRate)}/GB)
                for mid-market value, while Oxylabs runs{" "}
                {usd(oxylabsRow.totalCost)} ({usd(oxylabsRow.effectiveRate)}/GB)
                for larger enterprise IP pools and hardened anti-bot targets.
                Custom enterprise contracts above 1 TB can negotiate lower
                rates.
              </p>
            )}
          </section>

          <div className="space-y-3 pt-2 text-center">
            <p className="mx-auto max-w-lg text-sm text-muted-foreground">
              Per-GB pricing is only half the story. Compare KYC friction, Web
              Unlocker alternatives, AI scrapers, and self-hosted stacks in our
              2027 developer guides.
            </p>
            <div className="flex flex-col items-center gap-3">
              <Link
                href="/blog/best-bright-data-alternatives"
                className="cta-glow-pill not-prose focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
              >
                <span aria-hidden="true" className="cta-glow-pill-halo" />
                <span aria-hidden="true" className="cta-glow-pill-arc" />
                <span className="cta-glow-pill-inner px-5 py-3 font-mono text-sm font-medium">
                  Read 2027 Bright Data Alternatives Guide
                  <span aria-hidden="true" className="ml-1.5">
                    →
                  </span>
                </span>
              </Link>
              <Link
                href="/blog/oxylabs-vs-iproyal-vs-smartproxy-web-scraping-ai-agents"
                className="text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
              >
                Or read Oxylabs vs Decodo vs IPRoyal (2027 Review) →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
