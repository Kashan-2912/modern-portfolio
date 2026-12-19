"use client"
import { useState } from "react"

import { AffiliateLink } from "@/components/monetization/affiliate-link"
import { trackEvent } from "@/lib/events"

import { quote, sizes } from "./pricing"

const fmt = (n: number) => n.toLocaleString("en-US")
const usd = (n?: number) =>
  n === undefined ? "n/a" : "$" + n.toFixed(Number.isInteger(n) ? 0 : 2)
export function Calculator() {
  const [annual, setAnnual] = useState(false)
  const [values, set] = useState(["10000", "4", "0"])
  const [readers, issues, extras] = values.map(Number)
  const valid = values.every(
    (v, i) =>
      /^\d+$/.test(v) &&
      Number(v) <= [2500000, 365, 99999999][i] &&
      Number(v) >= (i === 2 ? 0 : 1)
  )
  const { sends, tier, rows } = quote(readers, issues, extras)
  const next = quote(readers, issues + 1, extras).tier
  const cost = (row: (typeof rows)[number]) =>
    annual
      ? row[2] === undefined
        ? undefined
        : Math.round(row[2] * 12)
      : row[1]
  const period = annual ? "year" : "month"
  const update = (i: number, v: string) =>
    set((old) => old.map((x, k) => (k === i ? v : x)))
  const index = sizes.reduce(
    (best, n, i) =>
      Math.abs(n - readers) < Math.abs(sizes[best] - readers) ? i : best,
    0
  )
  return (
    <div className="space-y-6">
      <section className="space-y-5 rounded-xl border border-edge p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {["Active readers", "Issues / month", "Extra emails"].map(
            (label, i) => (
              <label
                className={
                  "space-y-1 text-sm " +
                  (i === 0 ? "col-span-2 sm:col-span-1" : "")
                }
                key={label}
              >
                {label}
                <input
                  type="number"
                  min={i === 2 ? 0 : 1}
                  max={[2500000, 365, 99999999][i]}
                  inputMode="numeric"
                  className="block w-full rounded-lg border border-edge bg-background px-2 py-2 font-mono text-lg"
                  value={values[i]}
                  onChange={(e) => update(i, e.target.value)}
                />
              </label>
            )
          )}
        </div>
        <div>
          <input
            type="range"
            aria-label="Reader presets"
            aria-valuetext={fmt(sizes[index]) + " readers"}
            className="block h-7 w-full cursor-pointer accent-orange-500"
            min="0"
            max={sizes.length - 1}
            value={index}
            onChange={(e) => update(0, String(sizes[Number(e.target.value)]))}
            onPointerUp={() =>
              trackEvent({
                name: "calculator_interact",
                properties: { calculator: "newsletter" },
              })
            }
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>250</span>
            <span>Reader presets</span>
            <span>2.5 million</span>
          </div>
        </div>
        <label className="block text-sm">
          Quick adjust (1 to 31 issues)
          <input
            aria-label="Adjust issues per month"
            type="range"
            min="1"
            max="31"
            value={Math.min(31, Math.max(1, issues))}
            onChange={(e) => update(1, e.target.value)}
            className="block h-7 w-full cursor-pointer accent-orange-500"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 4, 5, 30].map((n) => (
            <button
              type="button"
              key={n}
              aria-pressed={issues === n}
              className="rounded-full border border-edge px-3 py-1 text-sm hover:border-orange-500 aria-pressed:bg-foreground aria-pressed:text-background"
              onClick={() => update(1, String(n))}
            >
              {n} {n === 1 ? "issue" : "issues"}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Each issue goes to everyone. Include tests, welcomes, confirmations
          and automation sends in extra emails.
        </p>
      </section>
      {!valid ? (
        <p role="alert">
          Enter whole numbers. Use 1 to 2,500,000 readers, 1 to 365 issues and 0
          to 99,999,999 extra emails.
        </p>
      ) : (
        <>
          <div
            role="group"
            aria-label="Billing period"
            className="flex w-fit rounded-full bg-muted p-1"
          >
            {["Monthly billing", "Annual billing"].map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={annual === Boolean(i)}
                onClick={() => setAnnual(Boolean(i))}
                className="rounded-full px-4 py-2 text-sm font-medium aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {label}
              </button>
            ))}
          </div>
          <section
            aria-live="polite"
            className="rounded-xl bg-zinc-950 p-5 text-white ring-1 ring-edge sm:p-6"
          >
            <p className="text-sm text-zinc-300">
              {fmt(readers)} × {issues} + {fmt(extras)} = {fmt(sends)} emails
              this month
            </p>
            {tier ? (
              <>
                <div className="my-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-xl font-semibold">MailCheap {tier[0]}</h2>
                  <strong className="text-4xl tracking-tight">
                    {usd(cost(rows[0]))}
                    <span className="text-base font-normal"> / {period}</span>
                  </strong>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-zinc-700">
                  <div
                    className="h-full bg-orange-400"
                    style={{ width: (sends / tier[2]) * 100 + "%" }}
                  />
                </div>
                <p className="mt-2 text-sm text-zinc-300">
                  {fmt(tier[2] - sends)} sends left · {fmt(tier[1])} active
                  reader limit
                </p>
                <p className="mt-3 text-sm">
                  {annual
                    ? usd((tier[3] * 10) / 12) + " per month on average."
                    : usd(tier[3] * 12) + " for 12 months at this rate."}{" "}
                  Paying yearly saves {usd(tier[3] * 2)} over 12 monthly
                  payments on this plan.
                </p>
                <p className="mt-2 text-sm text-orange-200">
                  {!next
                    ? "One more issue exceeds the listed plans."
                    : next === tier
                      ? "One more full issue fits at the same price."
                      : "One more issue needs " +
                        next[0] +
                        " at " +
                        usd(next[3] * (annual ? 10 : 1)) +
                        " per " +
                        period +
                        "."}
                </p>
              </>
            ) : (
              <p>Above the published MailCheap limits. Ask for a quote.</p>
            )}
          </section>
          <section>
            <h2 className="mb-3 text-xl font-semibold">
              {annual ? "Annual" : "Monthly"} cost in USD
            </h2>
            <table className="w-full table-fixed text-right text-sm tabular-nums">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="w-[44%] text-left">Paid plan</th>
                  <th>Per {period}</th>
                  <th>vs MailCheap</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const [name] = row
                  const price = cost(row)
                  const base = cost(rows[0])
                  const diff =
                    price === undefined || base === undefined
                      ? undefined
                      : price - base
                  return (
                    <tr
                      key={name}
                      className={
                        "border-t border-edge " +
                        (i === 0 ? "font-semibold" : "")
                      }
                    >
                      <th scope="row" className="py-3 text-left font-medium">
                        {name}
                      </th>
                      <td>{usd(price)}</td>
                      <td>
                        {diff === undefined
                          ? "n/a"
                          : i === 0
                            ? "Base"
                            : diff === 0
                              ? "Same"
                              : usd(Math.abs(diff)) +
                                (diff > 0 ? " more" : " less")}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Annual costs use yearly billing rates. Differences compare plan
              fees only. Prices checked Oct to Dec 2026. n/a means no verified
              price at this size and billing period. Try 1,000 or 10,000
              readers. Competitor prices use audience size only. Check send
              limits and billable contacts separately.
            </p>
          </section>
          <section className="space-y-2 border-y border-edge py-4 text-sm">
            <h2 className="font-semibold">Free options to check first</h2>
            <p>
              Substack costs $0 to send a free newsletter.
              {readers <= 10000
                ? " Kit includes one automation up to 10,000 subscribers."
                : ""}
              {readers <= 2500
                ? " beehiiv covers up to 2,500 subscribers."
                : ""}
              {readers <= 250 ? " Mailchimp covers up to 250 contacts." : ""}
            </p>
          </section>
          {tier && (
            <div>
              <p className="mb-2 text-xs text-muted-foreground">
                I earn a commission if you sign up through my link.
              </p>
              <AffiliateLink
                id="mailcheap"
                placement="calculator"
                className="inline-block rounded-full bg-orange-400 px-5 py-2 font-semibold text-black hover:bg-orange-300"
              >
                Sign up for MailCheap
              </AffiliateLink>
            </div>
          )}
        </>
      )}
    </div>
  )
}
