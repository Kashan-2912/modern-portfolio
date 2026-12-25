/** Month these prices were last read from apify.com and Apify's public API. */
export const APIFY_PRICES_CHECKED = "December 2026"

export type PlanId = "free" | "starter" | "scale" | "business"

interface Plan {
  id: PlanId
  name: string
  monthlyFee: number
  /** Monthly price when billed once a year. */
  annualFee: number
  /** Usage included in the fee each month. It does not roll over. */
  included: number
  /** Most pay-as-you-go usage the plan allows on top of the included amount. */
  maxExtra: number
  computeUnit: number
  residentialGb: number
  maxRamGb: number
}

export const PLANS: readonly Plan[] = [
  {
    id: "free",
    name: "Free",
    monthlyFee: 0,
    annualFee: 0,
    included: 5,
    maxExtra: 0,
    computeUnit: 0.2,
    residentialGb: 8,
    maxRamGb: 16,
  },
  {
    id: "starter",
    name: "Starter",
    monthlyFee: 19,
    annualFee: 17,
    included: 19,
    maxExtra: 100,
    computeUnit: 0.2,
    residentialGb: 8,
    maxRamGb: 64,
  },
  {
    id: "scale",
    name: "Scale",
    monthlyFee: 199,
    annualFee: 179,
    included: 199,
    maxExtra: 1000,
    computeUnit: 0.16,
    residentialGb: 7.5,
    maxRamGb: 256,
  },
  {
    id: "business",
    name: "Business",
    monthlyFee: 999,
    annualFee: 899,
    included: 999,
    maxExtra: 5000,
    computeUnit: 0.13,
    residentialGb: 7,
    maxRamGb: 512,
  },
]

interface StoreActor {
  id: string
  name: string
  /** What one billed result is, in the plural. */
  unit: string
  /** USD per 1,000 results on each plan, without add-ons. */
  per1000: Record<PlanId, number>
}

export const STORE_ACTORS = [
  {
    id: "google-maps",
    name: "Google Maps Scraper",
    unit: "places",
    per1000: { free: 4, starter: 3, scale: 2, business: 1.5 },
  },
  {
    id: "google-reviews",
    name: "Google Maps Reviews Scraper",
    unit: "reviews",
    per1000: { free: 0.6, starter: 0.45, scale: 0.4, business: 0.3 },
  },
  {
    id: "instagram",
    name: "Instagram Scraper",
    unit: "results",
    per1000: { free: 2.7, starter: 2.3, scale: 1.9, business: 1.5 },
  },
  {
    id: "tiktok",
    name: "TikTok Scraper",
    unit: "results",
    per1000: { free: 3.7, starter: 3, scale: 2.3, business: 1.7 },
  },
  {
    id: "amazon",
    name: "Amazon Product Scraper",
    unit: "products",
    per1000: { free: 5, starter: 4, scale: 3.5, business: 3 },
  },
  {
    id: "zillow",
    name: "Zillow Search Scraper",
    unit: "listings",
    per1000: { free: 2.3, starter: 2, scale: 1.7, business: 1.3 },
  },
  {
    id: "google-search",
    name: "Google Search Scraper",
    unit: "result pages",
    per1000: { free: 4.5, starter: 2.5, scale: 1.95, business: 1.8 },
  },
] as const satisfies readonly StoreActor[]

export type StoreActorId = (typeof STORE_ACTORS)[number]["id"]

export type Workload =
  | { mode: "store"; actorId: StoreActorId; results: number }
  | {
      mode: "compute"
      memoryGb: number
      minutesPerRun: number
      runs: number
      residentialGb: number
    }

export interface PlanQuote {
  id: PlanId
  name: string
  fee: number
  usage: number
  extra: number
  total: number
  fits: boolean
  /** Why the plan cannot run this workload. */
  reason?: string
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

/** Compute units = memory in GB × hours. */
export function computeUnits(
  memoryGb: number,
  minutesPerRun: number,
  runs: number
): number {
  return (memoryGb * minutesPerRun * runs) / 60
}

function usageOn(plan: Plan, work: Workload): number {
  if (work.mode === "store") {
    const actor = STORE_ACTORS.find((item) => item.id === work.actorId)
    return ((actor?.per1000[plan.id] ?? 0) * work.results) / 1000
  }
  return (
    computeUnits(work.memoryGb, work.minutesPerRun, work.runs) *
      plan.computeUnit +
    work.residentialGb * plan.residentialGb
  )
}

export function calculateApifyCosts(work: Workload, annual: boolean) {
  const rows: PlanQuote[] = PLANS.map((plan) => {
    const usage = round2(usageOn(plan, work))
    const extra = round2(Math.max(0, usage - plan.included))
    const fee = annual ? plan.annualFee : plan.monthlyFee
    const tooMuchRam = work.mode === "compute" && work.memoryGb > plan.maxRamGb
    const overLimit = extra > plan.maxExtra

    return {
      id: plan.id,
      name: plan.name,
      fee,
      usage,
      extra,
      total: round2(fee + extra),
      fits: !tooMuchRam && !overLimit,
      ...(tooMuchRam
        ? { reason: `Needs more than ${plan.maxRamGb} GB of memory` }
        : overLimit && {
            reason:
              plan.id === "free"
                ? "Over the $5 of free usage"
                : `Over the $${plan.maxExtra.toLocaleString("en-US")} pay-as-you-go limit`,
          }),
    }
  })

  const cheapest = rows
    .filter((row) => row.fits)
    .reduce<PlanQuote | null>(
      (best, row) => (!best || row.total < best.total ? row : best),
      null
    )

  return { rows, cheapest }
}
