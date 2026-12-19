"use client"

import { useState } from "react"

import { AffiliateLink } from "@/components/monetization/affiliate-link"
import { trackEvent } from "@/lib/events"

import { quote } from "./pricing"

const fmt = (n: number) => n.toLocaleString("en-US")
const usd = (n: number) => "$" + fmt(n)
const schedules = [
  ["Monthly", 1],
  ["Twice a month", 2],
  ["Weekly", 4],
  ["Daily", 30],
  ["Custom", 0],
] as const
const field =
  "mt-1 block w-full rounded-lg border border-edge bg-background px-3 py-2 text-lg tabular-nums focus-visible:outline-2 focus-visible:outline-orange-500"
const choice =
  "min-h-11 rounded-lg border border-edge px-1 py-2 text-sm hover:border-orange-400 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-orange-500"
function valid(value: string, min: number, max: number) {
  return /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max
}

export function Calculator() {
  const [list, setList] = useState("10000")
  const [frequency, setFrequency] = useState<number>(4)
  const [custom, setCustom] = useState("5")
  const [extra, setExtra] = useState("")
  const [annual, setAnnual] = useState(false)
  const readers = Number(list)
  const issues = frequency || Number(custom)
  const extras = Number(extra)
  const listOk = valid(list, 1, 2500000)
  const issuesOk = frequency !== 0 || valid(custom, 1, 365)
  const extraOk = !extra || valid(extra, 0, 99999999)
  const ready = listOk && issuesOk && extraOk
  const { sends, tier, rows } = quote(readers, issues, extras)
  const next = quote(readers, issues + 1, extras).tier
  const period = annual ? "year" : "month"
  const bill = (price: number) => price * (annual ? 10 : 1)
  const comparisons = rows
    .slice(1)
    .flatMap(([name, m, y]) => {
      const rate = annual ? y : m
      return rate === undefined
        ? []
        : [{ name, price: annual ? Math.round(rate * 12) : rate }]
    })
    .sort((a, b) => a.price - b.price)
  function reset() {
    setList("10000")
    setFrequency(4)
    setCustom("5")
    setExtra("")
    setAnnual(false)
  }
  function track() {
    trackEvent({
      name: "calculator_interact",
      properties: { calculator: "newsletter" },
    })
  }
  return (
    <div className="space-y-6">
      <div className="grid overflow-hidden rounded-2xl border border-edge md:grid-cols-[1.1fr_1fr]">
        <div
          className="min-w-0 space-y-3 p-3 sm:space-y-5 sm:p-5"
          onBlur={(e) => {
            if (e.target.tagName === "INPUT") track()
          }}
        >
          <div>
            <label className="font-medium">
              How many subscribers?
              <input
                type="text"
                inputMode="numeric"
                className={field}
                value={list}
                onChange={(e) => setList(e.target.value.replaceAll(",", ""))}
                aria-invalid={!listOk}
              />
            </label>
            {!listOk && (
              <p role="alert" className="mt-1 text-sm">
                Enter a whole number from 1 to 2,500,000.
              </p>
            )}
            <div className="mt-2 grid grid-cols-2 gap-1.5 min-[370px]:grid-cols-4">
              {[500, 1000, 10000, 50000].map((n) => (
                <button
                  type="button"
                  key={n}
                  className={choice}
                  aria-pressed={readers === n}
                  onClick={() => {
                    setList(String(n))
                    track()
                  }}
                >
                  {fmt(n)}
                </button>
              ))}
            </div>
          </div>
          <fieldset>
            <legend className="mb-2 font-medium">How often do you send?</legend>
            <div className="grid grid-cols-2 gap-2">
              {schedules.map(([name, n]) => (
                <button
                  key={name}
                  type="button"
                  className={choice + (n === 0 ? " col-span-2" : "")}
                  aria-pressed={frequency === n}
                  onClick={() => {
                    setFrequency(n)
                    track()
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            {frequency === 0 ? (
              <label className="mt-2 block text-sm">
                Newsletters per month
                <input
                  type="text"
                  inputMode="numeric"
                  value={custom}
                  className={field}
                  aria-invalid={!issuesOk}
                  onChange={(e) => setCustom(e.target.value)}
                />
                {!issuesOk && (
                  <span role="alert">Enter a whole number from 1 to 365.</span>
                )}
              </label>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                {frequency === 4
                  ? "We use 4 sends a month. For a month with 5 Fridays, choose Custom and enter 5."
                  : frequency === 30
                    ? "We use 30 sends. Choose Custom for a shorter or longer month."
                    : "Each newsletter goes to your whole list."}
              </p>
            )}
          </fieldset>
          <details className="text-sm">
            <summary className="cursor-pointer py-3 font-medium">
              Extra emails{" "}
              {extraOk && extras > 0 ? "(" + fmt(extras) + ")" : "(optional)"}
            </summary>
            <label className="mt-2 block">
              Tests, welcome emails and confirmations this month
              <input
                className={field}
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={extra}
                aria-invalid={!extraOk}
                onChange={(e) => setExtra(e.target.value.replaceAll(",", ""))}
              />
            </label>
            {!extraOk && (
              <p role="alert">Enter a whole number from 0 to 99,999,999.</p>
            )}
          </details>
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
            {["Pay monthly", "Pay yearly"].map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={annual === Boolean(i)}
                className="min-h-11 rounded-full py-2 text-sm font-medium aria-pressed:bg-white aria-pressed:text-black"
                onClick={() => {
                  setAnnual(Boolean(i))
                  track()
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true" className="space-y-4">
            {!ready ? (
              <p>Check your numbers to see your price.</p>
            ) : !tier ? (
              <p>
                Your list or email volume exceeds MailCheap’s published plans.
                Ask for a custom quote.
              </p>
            ) : (
              <>
                <div>
                  <h2 className="font-medium text-orange-300">
                    MailCheap {tier[0]}
                  </h2>
                  <p className="mt-2">
                    <strong className="text-4xl tracking-tight">
                      {usd(bill(tier[3]))}
                    </strong>{" "}
                    per {period}
                  </p>
                  <p className="mt-1 text-sm text-zinc-300">
                    {annual
                      ? "Save " +
                        usd(tier[3] * 2) +
                        " compared with 12 monthly payments."
                      : "Pay yearly for " +
                        usd(tier[3] * 10) +
                        " and save " +
                        usd(tier[3] * 2) +
                        " a year."}
                  </p>
                </div>
                <div className="border-t border-zinc-700 pt-4 text-sm">
                  <p>
                    {fmt(readers)} {readers === 1 ? "reader" : "readers"} ×{" "}
                    {issues} {issues === 1 ? "newsletter" : "newsletters"}
                    {extras > 0 ? " + " + fmt(extras) + " extra" : ""}
                  </p>
                  <p className="mt-1 text-lg font-medium">
                    {fmt(sends)} {sends === 1 ? "email" : "emails"} this month
                  </p>
                  <div className="my-2 h-1.5 overflow-hidden rounded-full bg-zinc-700">
                    <div
                      className="h-full rounded-full bg-orange-400"
                      style={{ width: (sends / tier[2]) * 100 + "%" }}
                    />
                  </div>
                  <p className="text-zinc-300">
                    {fmt(tier[2] - sends)} of {fmt(tier[2])} emails left
                  </p>
                  <p className="text-zinc-300">
                    Up to {fmt(tier[1])} subscribers
                  </p>
                </div>
                <p className="text-sm">
                  {!next
                    ? "Another newsletter would exceed the largest plan."
                    : next === tier
                      ? "You can send another newsletter this month at no extra cost."
                      : "One more newsletter would put you on " +
                        next[0] +
                        " at " +
                        usd(bill(next[3])) +
                        " per " +
                        period +
                        "."}
                </p>
              </>
            )}
          </div>
        </section>
      </div>
      {ready && (
        <>
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">
              Compare {annual ? "yearly" : "monthly"} prices
            </h2>
            <p className="text-sm">
              Sending a free newsletter? Substack costs $0.
              {readers <= 10000
                ? " Kit also has a free plan with one automation for up to 10,000 subscribers."
                : ""}
              {readers <= 2500
                ? " beehiiv is free up to 2,500 subscribers."
                : ""}
              {readers <= 250 ? " Mailchimp is free up to 250 contacts." : ""}
            </p>
            <table className="w-full text-right text-sm tabular-nums max-sm:[&_td]:pl-2 max-sm:[&_th]:leading-snug">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="text-left">Paid plan</th>
                  <th className="pl-2">USD / {period}</th>
                  {tier && <th className="pl-2">vs MailCheap</th>}
                </tr>
              </thead>
              <tbody>
                {tier && (
                  <tr className="border-t border-edge font-semibold">
                    <th scope="row" className="py-3 text-left">
                      MailCheap {tier[0]}
                    </th>
                    <td>{usd(bill(tier[3]))}</td>
                    <td>Your quote</td>
                  </tr>
                )}
                {comparisons.map(({ name, price }) => {
                  const diff = tier ? price - bill(tier[3]) : 0
                  return (
                    <tr className="border-t border-edge" key={name}>
                      <th scope="row" className="py-3 text-left font-normal">
                        {name}
                      </th>
                      <td>{usd(price)}</td>
                      {tier && (
                        <td>
                          {diff === 0
                            ? "Same"
                            : usd(Math.abs(diff)) +
                              (diff > 0 ? " more" : " less")}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Only prices available for {fmt(readers)} subscribers with{" "}
              {annual ? "yearly" : "monthly"} billing are shown. Other platforms
              may charge for extra sends or contacts. Prices checked October to
              December 2026.
            </p>
          </section>
          {tier && (
            <div className="text-center">
              <AffiliateLink glow id="mailcheap" placement="calculator">
                Sign up for MailCheap
              </AffiliateLink>
              <p className="mt-1 text-xs text-muted-foreground">
                I earn a commission if you sign up through my link.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
