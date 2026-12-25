"use client"

import Link from "next/link"
import { useState } from "react"

import { AffiliateLink } from "@/components/monetization/affiliate-link"
import { trackEvent } from "@/lib/events"

import {
  APIFY_PRICES_CHECKED,
  calculateApifyCosts,
  computeUnits,
  STORE_ACTORS,
  type StoreActorId,
  type Workload,
} from "./pricing"

const usd = (n: number) =>
  "$" +
  n.toLocaleString("en-US", {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })

const RESULT_PRESETS = [1_000, 10_000, 50_000, 250_000] as const

const COMPUTE_FIELDS = [
  { key: "memoryGb", label: "Memory per run (GB)", max: 512, whole: false },
  { key: "minutes", label: "Minutes per run", max: 10_000, whole: false },
  { key: "runs", label: "Runs per month", max: 1_000_000, whole: true },
  {
    key: "proxyGb",
    label: "Residential proxy (GB per month)",
    max: 10_000,
    whole: false,
  },
] as const

type ComputeKey = (typeof COMPUTE_FIELDS)[number]["key"]

const COMPUTE_DEFAULTS: Record<ComputeKey, string> = {
  memoryGb: "4",
  minutes: "15",
  runs: "30",
  proxyGb: "1",
}

const field =
  "mt-1 block w-full rounded-lg border border-edge bg-background px-3 py-2 text-lg tabular-nums focus-visible:outline-2 focus-visible:outline-orange-500"
const choice =
  "min-h-11 rounded-lg border border-edge px-2 py-2 text-sm hover:border-orange-400 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-orange-500"

function isValid(value: string, max: number, whole: boolean) {
  const pattern = whole ? /^\d+$/ : /^\d+(\.\d+)?$/
  return pattern.test(value) && Number(value) <= max
}

export function ApifyCostCalculator() {
  const [mode, setMode] = useState<Workload["mode"]>("store")
  const [actorId, setActorId] = useState<StoreActorId>("google-maps")
  const [resultsInput, setResultsInput] = useState("10000")
  const [compute, setCompute] = useState(COMPUTE_DEFAULTS)
  const [annual, setAnnual] = useState(false)

  const actor =
    STORE_ACTORS.find((item) => item.id === actorId) ?? STORE_ACTORS[0]
  const resultsOk =
    isValid(resultsInput, 10_000_000, true) && Number(resultsInput) > 0
  const invalidField = COMPUTE_FIELDS.find(
    (item) => !isValid(compute[item.key], item.max, item.whole)
  )
  const inputOk = mode === "store" ? resultsOk : !invalidField

  const work: Workload =
    mode === "store"
      ? { mode, actorId, results: Number(resultsInput) }
      : {
          mode,
          memoryGb: Number(compute.memoryGb),
          minutesPerRun: Number(compute.minutes),
          runs: Number(compute.runs),
          residentialGb: Number(compute.proxyGb),
        }
  const estimate = inputOk ? calculateApifyCosts(work, annual) : null
  const cheapest = estimate?.cheapest

  function track() {
    trackEvent({
      name: "calculator_interact",
      properties: { calculator: "apify-cost" },
    })
  }

  return (
    <div className="space-y-6">
      <div className="grid overflow-hidden rounded-2xl border border-edge md:grid-cols-[1.15fr_1fr]">
        <div
          className="min-w-0 space-y-5 p-4 sm:p-5"
          onBlur={(e) => {
            if (e.target.tagName === "INPUT") track()
          }}
        >
          <fieldset>
            <legend className="mb-1.5 font-medium">What will you run?</legend>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ["store", "A ready-made Actor", "Pay per result"],
                  ["compute", "My own scraper", "Pay for compute"],
                ] as const
              ).map(([value, label, note]) => (
                <button
                  type="button"
                  key={value}
                  className={`${choice} text-left`}
                  aria-pressed={mode === value}
                  onClick={() => {
                    setMode(value)
                    track()
                  }}
                >
                  <span className="block font-medium">{label}</span>
                  <span className="block text-xs opacity-75">{note}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {mode === "store" ? (
            <>
              <label className="block font-medium">
                Actor
                <select
                  className={field}
                  value={actorId}
                  onChange={(e) => {
                    setActorId(e.target.value as StoreActorId)
                    track()
                  }}
                >
                  {STORE_ACTORS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <label className="font-medium">
                  {actor.unit[0].toUpperCase() + actor.unit.slice(1)} per month
                  <input
                    type="text"
                    inputMode="numeric"
                    className={field}
                    value={resultsInput}
                    onChange={(e) =>
                      setResultsInput(e.target.value.replaceAll(",", ""))
                    }
                    aria-invalid={!resultsOk}
                  />
                </label>
                {!resultsOk && (
                  <p role="alert" className="mt-1 text-sm text-red-500">
                    Enter a whole number from 1 to 10,000,000.
                  </p>
                )}
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {RESULT_PRESETS.map((n) => (
                    <button
                      type="button"
                      key={n}
                      className={choice}
                      aria-pressed={Number(resultsInput) === n}
                      onClick={() => {
                        setResultsInput(String(n))
                        track()
                      }}
                    >
                      {n / 1000}k
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div>
              <div className="grid gap-3 sm:grid-cols-2">
                {COMPUTE_FIELDS.map((item) => (
                  <label key={item.key} className="text-sm font-medium">
                    {item.label}
                    <input
                      type="text"
                      inputMode="decimal"
                      className={field}
                      value={compute[item.key]}
                      onChange={(e) =>
                        setCompute({
                          ...compute,
                          [item.key]: e.target.value.replaceAll(",", ""),
                        })
                      }
                      aria-invalid={
                        !isValid(compute[item.key], item.max, item.whole)
                      }
                    />
                  </label>
                ))}
              </div>
              {invalidField && (
                <p role="alert" className="mt-2 text-sm text-red-500">
                  {invalidField.label}: enter a{" "}
                  {invalidField.whole ? "whole number" : "number"} from 0 to{" "}
                  {invalidField.max.toLocaleString("en-US")}.
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                One compute unit is 1 GB of memory used for 1 hour.
                {!invalidField && (
                  <>
                    {" "}
                    This workload uses{" "}
                    {computeUnits(
                      Number(compute.memoryGb),
                      Number(compute.minutes),
                      Number(compute.runs)
                    ).toLocaleString("en-US", { maximumFractionDigits: 2 })}{" "}
                    compute units.
                  </>
                )}
              </p>
            </div>
          )}
        </div>

        <section className="flex flex-col gap-5 bg-zinc-950 p-5 text-white sm:p-6">
          <div
            role="group"
            aria-label="Billing period"
            className="grid grid-cols-2 rounded-full bg-zinc-800 p-1"
          >
            {(
              [
                ["Pay monthly", false],
                ["Pay yearly", true],
              ] as const
            ).map(([label, value]) => (
              <button
                key={label}
                type="button"
                aria-pressed={annual === value}
                className="min-h-11 rounded-full py-2 text-sm font-medium aria-pressed:bg-white aria-pressed:text-black"
                onClick={() => {
                  setAnnual(value)
                  track()
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div aria-live="polite" aria-atomic="true" className="space-y-4">
            {!estimate ? (
              <p>Check your numbers to see the cost.</p>
            ) : cheapest ? (
              <>
                <div>
                  <p className="text-xs font-medium tracking-wider text-orange-300 uppercase">
                    Lowest cost plan
                  </p>
                  <h2 className="mt-1 text-lg font-medium text-white">
                    Apify {cheapest.name}
                  </h2>
                  <p className="mt-1.5">
                    <strong className="text-4xl tracking-tight">
                      {usd(cheapest.total)}
                    </strong>{" "}
                    <span className="text-sm text-zinc-300">per month</span>
                  </p>
                </div>
                <dl className="space-y-1.5 border-t border-zinc-800 pt-4 text-sm text-zinc-300">
                  {[
                    ["Plan fee", cheapest.fee],
                    ["Usage at this plan's rates", cheapest.usage],
                    ["Extra usage you pay for", cheapest.extra],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-2">
                      <dt>{label}</dt>
                      <dd className="text-white tabular-nums">
                        {usd(Number(value))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
              <p>
                This is more than the Business plan allows. Ask Apify for a
                custom quote.
              </p>
            )}
          </div>
        </section>
      </div>

      {estimate && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Cost on every Apify plan</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-right text-sm tabular-nums">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pl-2 text-left">Plan</th>
                  <th className="px-2 py-2">Plan fee</th>
                  <th className="px-2 py-2">Your usage</th>
                  <th className="px-2 py-2">Extra</th>
                  <th className="px-2 py-2">Total per month</th>
                </tr>
              </thead>
              <tbody>
                {estimate.rows.map((row) => (
                  <tr
                    key={row.id}
                    className={
                      row.id === cheapest?.id
                        ? "border-t border-edge bg-orange-500/8 font-semibold"
                        : "border-t border-edge"
                    }
                  >
                    <th scope="row" className="py-3 pl-2 text-left">
                      {row.name}
                    </th>
                    <td className="px-2 py-3">{usd(row.fee)}</td>
                    <td className="px-2 py-3">{usd(row.usage)}</td>
                    {row.fits ? (
                      <>
                        <td className="px-2 py-3">{usd(row.extra)}</td>
                        <td className="py-3 pr-2 pl-2">{usd(row.total)}</td>
                      </>
                    ) : (
                      <td
                        colSpan={2}
                        className="py-3 pr-2 pl-2 text-muted-foreground"
                      >
                        {row.reason}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Prices were read from Apify in {APIFY_PRICES_CHECKED}. The estimate
            leaves out tax, storage, data transfer, optional add-ons, and small
            Actor start fees. Run a small test and check its cost in Apify before
            a big job.
          </p>
        </section>
      )}

      <div className="space-y-3 text-center">
        <AffiliateLink glow id="apifyPricing" placement="apify_calculator">
          Check current Apify prices
        </AffiliateLink>
        <p className="text-xs text-muted-foreground">
          Affiliate link. I may earn a commission if you become a paying
          customer. It does not change your price or this estimate.
        </p>
        <p>
          <Link
            href="/blog/apify-pricing"
            className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Read how Apify pricing works →
          </Link>
        </p>
      </div>
    </div>
  )
}
