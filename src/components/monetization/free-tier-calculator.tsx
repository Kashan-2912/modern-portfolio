"use client"

import { usePathname } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

import { trackEvent } from "@/lib/events"
import { cn } from "@/lib/utils"

import { AffiliateLink } from "./affiliate-link"

type WorkloadType = "static" | "nextjs-ssr" | "always-on"

const WORKLOAD_OPTIONS: Array<{
  value: WorkloadType
  label: string
}> = [
  { value: "static", label: "Static site" },
  { value: "nextjs-ssr", label: "Next.js with server pages" },
  { value: "always-on", label: "WebSocket, n8n, or worker" },
]

/** Published free plan limits, checked December 2026. */
const VERCEL_TRANSFER_GB = 100
const VERCEL_FUNCTION_CALLS = 1_000_000
const VERCEL_MAX_SECONDS = 300
const CLOUDFLARE_DAILY_REQUESTS = 100_000

interface Recommendation {
  winner: string
  reason: string
  notes: string[]
  suggestRailway?: boolean
}

interface Usage {
  workload: WorkloadType
  transferGb: number
  dailyRequests: number
  maxSeconds: number
  commercial: boolean
}

function evaluateFreeTier({
  workload,
  transferGb,
  dailyRequests,
  maxSeconds,
  commercial,
}: Usage): Recommendation {
  if (workload === "always-on") {
    return {
      winner: "An always-on container host",
      reason:
        "Neither free plan is made for processes that run all the time. Keep the website on Vercel or Cloudflare and host this part separately.",
      notes: [],
      suggestRailway: true,
    }
  }

  const vercelProblems: string[] = []
  if (commercial) {
    vercelProblems.push("Vercel Hobby does not allow commercial use")
  }
  if (transferGb > VERCEL_TRANSFER_GB) {
    vercelProblems.push(`Over Vercel's ${VERCEL_TRANSFER_GB} GB of traffic`)
  }

  if (workload === "static") {
    return {
      winner: "Cloudflare Free",
      reason:
        "Static files are free and unmetered on Cloudflare, and commercial use is allowed.",
      notes: vercelProblems.length
        ? vercelProblems
        : ["Vercel Hobby also fits this usage"],
    }
  }

  if (dailyRequests * 30 > VERCEL_FUNCTION_CALLS) {
    vercelProblems.push("Over Vercel's 1 million function calls a month")
  }
  if (maxSeconds > VERCEL_MAX_SECONDS) {
    vercelProblems.push(`Over Vercel's ${VERCEL_MAX_SECONDS}-second limit`)
  }

  if (vercelProblems.length === 0) {
    return {
      winner: "Vercel Hobby",
      reason:
        "Your usage fits the free plan, and Next.js works without extra setup.",
      notes: [
        "Vercel also limits CPU time to 4 hours a month",
        "Cloudflare Free allows 10 ms of CPU time per request",
      ],
    }
  }

  if (dailyRequests > CLOUDFLARE_DAILY_REQUESTS) {
    return {
      winner: "A paid plan",
      reason:
        "This is over both free plans. Cloudflare Workers starts at $5 a month and Vercel Pro at $20 per user a month.",
      notes: [
        ...vercelProblems,
        "Over Cloudflare's 100,000 requests a day",
      ],
    }
  }

  return {
    winner: "Cloudflare Free, if your pages are light",
    reason:
      "Cloudflare allows 10 ms of CPU time per request on the free plan. If your pages need more, compare Workers at $5 a month with Vercel Pro at $20 per user a month.",
    notes: vercelProblems,
  }
}

export function FreeTierCalculator() {
  const pathname = usePathname()
  const [transferGb, setTransferGb] = useState(50)
  const [dailyRequests, setDailyRequests] = useState(10_000)
  const [maxSeconds, setMaxSeconds] = useState(10)
  const [commercial, setCommercial] = useState(false)
  const [workload, setWorkload] = useState<WorkloadType>("nextjs-ssr")
  const hasMounted = useRef(false)

  const result = useMemo(
    () =>
      evaluateFreeTier({
        workload,
        transferGb,
        dailyRequests,
        maxSeconds,
        commercial,
      }),
    [workload, transferGb, dailyRequests, maxSeconds, commercial]
  )

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true
      return
    }
    const timer = setTimeout(() => {
      trackEvent({
        name: "calculator_interact",
        properties: {
          calculator: "hosting-free-tier",
          workload,
          transfer_gb: transferGb,
          daily_requests: dailyRequests,
          max_seconds: maxSeconds,
          commercial,
          winner: result.winner,
          page: pathname || "/",
        },
      })
    }, 600)

    return () => clearTimeout(timer)
  }, [
    workload,
    transferGb,
    dailyRequests,
    maxSeconds,
    commercial,
    result.winner,
    pathname,
  ])

  return (
    <div className="not-prose my-6 rounded-xl border border-edge bg-muted/20 p-4 sm:p-5">
      <div className="mb-4 space-y-1">
        <p className="font-mono text-xs font-medium tracking-wider uppercase text-muted-foreground">
          Free plan fit check
        </p>
        <p className="text-sm text-muted-foreground">
          Enter your expected usage to see which free plan fits. Limits checked
          December 2026.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {WORKLOAD_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            aria-pressed={workload === opt.value}
            onClick={() => setWorkload(opt.value)}
            className={cn(
              "rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors",
              workload === opt.value
                ? "border-foreground bg-foreground text-background"
                : "border-edge bg-background text-muted-foreground hover:text-foreground"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <RangeField
          label="Traffic"
          display={`${transferGb} GB/mo`}
          min={10}
          max={600}
          step={10}
          value={transferGb}
          onChange={setTransferGb}
        />
        <RangeField
          label="Server requests"
          display={`${dailyRequests.toLocaleString("en-US")}/day`}
          min={1000}
          max={200000}
          step={1000}
          value={dailyRequests}
          onChange={setDailyRequests}
        />
        <RangeField
          label="Longest request"
          display={`${maxSeconds}s`}
          min={1}
          max={600}
          step={1}
          value={maxSeconds}
          onChange={setMaxSeconds}
        />
      </div>

      <label className="mt-4 flex w-fit items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={commercial}
          onChange={(e) => setCommercial(e.target.checked)}
          className="size-4 accent-foreground"
        />
        This project makes money or is for a client
      </label>

      <div className="mt-4 rounded-lg border border-edge bg-background p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] uppercase text-muted-foreground">
              Best fit
            </span>
            <p className="text-base font-semibold tracking-tight text-foreground">
              {result.winner}
            </p>
          </div>

          {result.suggestRailway && (
            <div className="text-right">
              <AffiliateLink
                id="railway"
                placement="free_tier_calculator"
                className="inline-flex items-center gap-1 rounded-md border border-edge bg-muted/40 px-2.5 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-accent"
              >
                Try Railway ↗
              </AffiliateLink>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Referral link
              </p>
            </div>
          )}
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {result.reason}
        </p>

        {result.notes.length > 0 && (
          <ul className="mt-2.5 space-y-1 border-t border-edge pt-2">
            {result.notes.map((item) => (
              <li
                key={item}
                className="font-mono text-[11px] text-muted-foreground"
              >
                • {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function RangeField({
  label,
  display,
  value,
  onChange,
  ...range
}: {
  label: string
  display: string
  min: number
  max: number
  step: number
  value: number
  onChange: (value: number) => void
}) {
  return (
    <label className="space-y-1.5">
      <span className="flex items-center justify-between font-mono text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium text-foreground">{display}</span>
      </span>
      <input
        type="range"
        {...range}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-foreground"
      />
    </label>
  )
}
