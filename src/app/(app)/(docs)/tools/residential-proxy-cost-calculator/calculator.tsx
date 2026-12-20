"use client"

import Link from "next/link"
import { useState } from "react"

import { trackEvent } from "@/lib/events"

import {
  type BillingMode,
  calculateProxyCosts,
  estimateGbFromRequests,
} from "./pricing"

const fmt = (n: number) => n.toLocaleString("en-US")
const usd = (n: number) =>
  "$" +
  n.toLocaleString("en-US", {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })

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

export function ResidentialProxyCalculator() {
  const [inputMode, setInputMode] = useState<"gb" | "requests">("gb")
  const [gbInput, setGbInput] = useState("100")
  const [requestsInput, setRequestsInput] = useState("100000")
  const [payloadKb, setPayloadKb] = useState<number>(500)
  const [retryPercent, setRetryPercent] = useState<number>(15)
  const [billingMode, setBillingMode] = useState<BillingMode>("monthly")

  const gbOk = inputMode !== "gb" || validNumber(gbInput, 1, 5000)
  const reqOk =
    inputMode !== "requests" || validNumber(requestsInput, 100, 50000000)
  const ready = gbOk && reqOk

  const baseGb =
    inputMode === "gb"
      ? Number(gbInput) || 1
      : estimateGbFromRequests(Number(requestsInput) || 1000, payloadKb)

  const estimate = calculateProxyCosts(baseGb, retryPercent, billingMode)
  const decodoRow = estimate.rows.find((r) => r.id === "decodo")
  const oxylabsRow = estimate.rows.find((r) => r.id === "oxylabs")
  const iproyalRow = estimate.rows.find((r) => r.id === "iproyal")

  const effectivePer1kPages =
    inputMode === "requests" && Number(requestsInput) > 0
      ? (estimate.cheapest.totalCost / Number(requestsInput)) * 1000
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
            <legend className="mb-2 font-medium">How do you want to estimate?</legend>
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
                    Lowest estimated cost
                  </p>
                  <h2 className="mt-1 text-lg font-medium text-white">
                    {estimate.cheapest.name}
                  </h2>
                  <p className="mt-1.5">
                    <strong className="text-4xl tracking-tight">
                      {usd(estimate.cheapest.totalCost)}
                    </strong>{" "}
                    <span className="text-sm text-zinc-300">
                      {billingMode === "payg" ? "one-time / PAYG" : "per month"}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-zinc-300">
                    Effective{" "}
                    <strong className="text-white">
                      {usd(estimate.cheapest.effectiveRate)}/GB
                    </strong>{" "}
                    ({estimate.cheapest.planLabel})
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
                  {estimate.savingsVsBrightData > 0 ? (
                    <p>
                      Saves{" "}
                      <strong className="text-orange-300">
                        {usd(estimate.savingsVsBrightData)}
                      </strong>{" "}
                      ({estimate.savingsPercent}%) vs Bright Data (
                      {usd(estimate.brightData.totalCost)}) at{" "}
                      {fmt(estimate.billableGb)} GB.
                    </p>
                  ) : (
                    <p>
                      At {fmt(estimate.billableGb)} GB, top-tier providers
                      converge on enterprise volume pricing.
                    </p>
                  )}
                  {billingMode === "payg" && iproyalRow && (
                    <p className="mt-1.5 text-xs text-zinc-400">
                      Note: IPRoyal ({usd(iproyalRow.totalCost)}) never expires
                      unused GBs, making it cheaper across irregular months.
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
              Sorted from lowest to highest total invoice for{" "}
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
                  {estimate.rows.map((row, idx) => {
                    const diff = row.totalCost - estimate.brightData.totalCost
                    return (
                      <tr
                        key={row.id}
                        className={
                          idx === 0
                            ? "border-t border-edge font-semibold"
                            : "border-t border-edge"
                        }
                      >
                        <th scope="row" className="py-3 text-left">
                          <span className="block">{row.name}</span>
                          <span className="block text-xs font-normal text-muted-foreground">
                            {row.planLabel}
                          </span>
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
                        <td className="py-3 pl-2">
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
