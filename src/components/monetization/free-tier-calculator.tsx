"use client"

import { ArrowUpRightIcon } from "lucide-react"
import { usePathname } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

import { AFFILIATES } from "@/config/affiliates"
import { trackEvent } from "@/lib/events"
import { cn } from "@/lib/utils"

type WorkloadType = "static-edge" | "nextjs-ssr" | "long-worker"

const WORKLOAD_OPTIONS: Array<{
  value: WorkloadType
  label: string
}> = [
  { value: "static-edge", label: "Static / Edge API" },
  { value: "nextjs-ssr", label: "Next.js SSR / App Router" },
  { value: "long-worker", label: "Long Worker / WebSocket / n8n" },
]

interface Recommendation {
  winner: "Cloudflare Free ($0)" | "Vercel Free ($0)" | "Railway (Usage-Based)"
  reason: string
  bottlenecks: string[]
  suggestRailway: boolean
}

function evaluateFreeTier(
  bandwidthGb: number,
  buildMinutes: number,
  maxExecSec: number,
  workload: WorkloadType
): Recommendation {
  const bottlenecks: string[] = []

  if (bandwidthGb > 125) {
    bottlenecks.push(
      `Vercel Free edge bandwidth cap (125 GB/mo) exceeded by ${bandwidthGb - 125} GB`
    )
  }
  if (buildMinutes > 450 && workload !== "static-edge") {
    bottlenecks.push(
      `Vercel Free build quota (450 min/mo) exceeded by ${buildMinutes - 450} min`
    )
  }
  if (maxExecSec > 30) {
    bottlenecks.push(
      `Cloudflare Workers Free CPU/request window (30s) exceeded at ${maxExecSec}s`
    )
  }
  if (maxExecSec > 60) {
    bottlenecks.push(
      `Vercel Free serverless timeout (60s) exceeded at ${maxExecSec}s`
    )
  }

  if (workload === "long-worker" || maxExecSec > 60) {
    return {
      winner: "Railway (Usage-Based)",
      reason:
        "Persistent processes, WebSockets, n8n self-hosting, or >60s jobs exceed both serverless free-tier timeouts. An always-on container avoids cold-start drops and unpredictable per-invocation overages.",
      bottlenecks,
      suggestRailway: true,
    }
  }

  if (workload === "nextjs-ssr") {
    if (bandwidthGb <= 125 && buildMinutes <= 450) {
      return {
        winner: "Vercel Free ($0)",
        reason:
          "Fits comfortably inside Vercel's 125 GB bandwidth, 450 build minutes, and 1024 MB / 60s serverless runtime with zero extra adapter setup.",
        bottlenecks,
        suggestRailway: false,
      }
    }

    return {
      winner: "Cloudflare Free ($0)",
      reason:
        "Your bandwidth or build frequency exceeds Vercel Free limits. Pair Cloudflare's 500 GB edge tier (via OpenNext/Workers) or offload heavy SSR containers to Railway.",
      bottlenecks,
      suggestRailway: true,
    }
  }

  // static-edge
  if (bandwidthGb <= 500 && maxExecSec <= 30) {
    return {
      winner: "Cloudflare Free ($0)",
      reason:
        "Cloudflare gives you 500 GB edge bandwidth, unlimited deployments, and 1000 req/s zone rate limits with ~30 ms cold starts.",
      bottlenecks,
      suggestRailway: false,
    }
  }

  return {
    winner: "Railway (Usage-Based)",
    reason:
      "Traffic above 500 GB/mo or >30s edge execution generally signals it's time for a dedicated origin or containerized worker alongside Cloudflare caching.",
    bottlenecks,
    suggestRailway: true,
  }
}

export function FreeTierCalculator() {
  const pathname = usePathname()
  const [bandwidthGb, setBandwidthGb] = useState(80)
  const [buildMinutes, setBuildMinutes] = useState(120)
  const [maxExecSec, setMaxExecSec] = useState(10)
  const [workload, setWorkload] = useState<WorkloadType>("nextjs-ssr")
  const hasMounted = useRef(false)

  const result = useMemo(
    () => evaluateFreeTier(bandwidthGb, buildMinutes, maxExecSec, workload),
    [bandwidthGb, buildMinutes, maxExecSec, workload]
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
          workload,
          bandwidth_gb: bandwidthGb,
          build_minutes: buildMinutes,
          max_exec_sec: maxExecSec,
          winner: result.winner,
          page: pathname || "/",
        },
      })
    }, 600)

    return () => clearTimeout(timer)
  }, [bandwidthGb, buildMinutes, maxExecSec, workload, result.winner, pathname])

  return (
    <div className="not-prose my-6 rounded-xl border border-edge bg-muted/20 p-4 sm:p-5">
      <div className="mb-4 space-y-1">
        <p className="font-mono text-xs font-medium tracking-wider uppercase text-muted-foreground">
          Interactive Fit Check · Free Tier Thresholds
        </p>
        <p className="text-sm text-muted-foreground">
          Adjust your expected monthly usage to see which runtime fits before
          hitting hard limits.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {WORKLOAD_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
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
        <label className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-muted-foreground">Bandwidth</span>
            <span className="font-medium text-foreground">
              {bandwidthGb} GB/mo
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={600}
            step={10}
            value={bandwidthGb}
            onChange={(e) => setBandwidthGb(Number(e.target.value))}
            className="w-full accent-foreground"
          />
        </label>

        <label className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-muted-foreground">Build Minutes</span>
            <span className="font-medium text-foreground">
              {buildMinutes} min/mo
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={600}
            step={15}
            value={buildMinutes}
            onChange={(e) => setBuildMinutes(Number(e.target.value))}
            className="w-full accent-foreground"
          />
        </label>

        <label className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-muted-foreground">Max Task Time</span>
            <span className="font-medium text-foreground">{maxExecSec}s</span>
          </div>
          <input
            type="range"
            min={1}
            max={120}
            step={1}
            value={maxExecSec}
            onChange={(e) => setMaxExecSec(Number(e.target.value))}
            className="w-full accent-foreground"
          />
        </label>
      </div>

      <div className="mt-4 rounded-lg border border-edge bg-background p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] uppercase text-muted-foreground">
              Recommended Fit
            </span>
            <p className="text-base font-semibold tracking-tight text-foreground">
              {result.winner}
            </p>
          </div>

          {result.suggestRailway && AFFILIATES.railway.url && (
            <a
              href={AFFILIATES.railway.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() => {
                trackEvent({
                  name: "affiliate_click",
                  properties: {
                    partner: "railway",
                    category: AFFILIATES.railway.category,
                    network: AFFILIATES.railway.network,
                    placement: "free_tier_calculator",
                    page: pathname || "/",
                  },
                })
              }}
              className="inline-flex items-center gap-1 rounded-md border border-edge bg-muted/40 px-2.5 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-accent"
            >
              Run container on Railway
              <ArrowUpRightIcon className="size-3.5 text-muted-foreground" />
            </a>
          )}
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {result.reason}
        </p>

        {result.bottlenecks.length > 0 && (
          <ul className="mt-2.5 space-y-1 border-t border-edge pt-2">
            {result.bottlenecks.map((item) => (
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
