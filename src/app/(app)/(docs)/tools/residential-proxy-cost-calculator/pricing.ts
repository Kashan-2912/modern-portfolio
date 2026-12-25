/** Month the published prices below were last compared with vendor pages. */
export const PROXY_PRICES_CHECKED = "December 2026"

export interface ProxyQuoteRow {
  id: "webshare" | "smartproxy" | "iproyal" | "oxylabs" | "brightdata"
  name: string
  poolSize: string
  billing: string
  rollover: string
  effectiveRate: number
  totalCost: number
  planLabel: string
  isOneTime?: boolean
}

export interface ProxyEstimate {
  baseGb: number
  retryGb: number
  billableGb: number
  rows: ProxyQuoteRow[]
  cheapest: ProxyQuoteRow
  brightData: ProxyQuoteRow
  savingsVsBrightData: number
  savingsPercent: number
}

interface Quote {
  totalCost: number
  effectiveRate: number
  planLabel: string
}

interface Tier {
  gb: number
  price: number
  label: string
}

/** smartproxy.ai traffic packs, valid for 30 days. */
const SMARTPROXY_PACKS: Tier[] = [
  { gb: 10, price: 9, label: "10 GB" },
  { gb: 60, price: 52, label: "60 GB" },
  { gb: 100, price: 85, label: "100 GB" },
  { gb: 300, price: 240, label: "300 GB" },
  { gb: 1000, price: 750, label: "1 TB" },
  { gb: 3000, price: 2000, label: "3 TB" },
  { gb: 5000, price: 3000, label: "5 TB" },
  { gb: 10000, price: 5000, label: "10 TB" },
]

/** Monthly plans convert to residential GB at the plan's own rate. */
const OXYLABS_PLANS = [
  { name: "Starter", price: 15, rate: 5 },
  { name: "Basic", price: 100, rate: 4 },
  { name: "Flexible", price: 500, rate: 3.5 },
  { name: "Enterprise", price: 2500, rate: 2 },
] as const

/**
 * List prices. A 50% coupon for the first three months is often advertised,
 * and the 141, 332, and 798 GB plan sizes seen online match that coupon rate.
 */
const BRIGHTDATA_PAYG_RATE = 8
const BRIGHTDATA_PLANS = [
  { price: 499, rate: 7, label: "$499 plan" },
  { price: 999, rate: 6, label: "$999 plan" },
  { price: 1999, rate: 5, label: "$1,999 plan" },
] as const

const WEBSHARE_PLANS: Tier[] = [
  { gb: 1, price: 3.5, label: "1 GB plan" },
  { gb: 10, price: 27.5, label: "10 GB plan" },
  { gb: 25, price: 65, label: "25 GB plan" },
  { gb: 50, price: 122.5, label: "50 GB plan" },
  { gb: 100, price: 225, label: "100 GB plan" },
  { gb: 250, price: 500, label: "250 GB plan" },
  { gb: 500, price: 875, label: "500 GB plan" },
  { gb: 1000, price: 1500, label: "1 TB plan" },
  { gb: 3000, price: 4200, label: "3 TB plan" },
]

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function toQuote(gb: number, totalCost: number, planLabel: string): Quote {
  return {
    totalCost: round2(totalCost),
    effectiveRate: round2(totalCost / gb),
    planLabel,
  }
}

function cheapestQuote(quotes: Quote[]): Quote {
  return quotes.reduce((best, item) =>
    item.totalCost < best.totalCost ? item : best
  )
}

/** Finds the lowest-cost mix of traffic packs that covers the volume. */
function quoteSmartproxy(gb: number): Quote {
  const units = Math.ceil(gb / 10)
  const cost = [0]
  const pick = [0]

  for (let u = 1; u <= units; u++) {
    cost[u] = Infinity
    SMARTPROXY_PACKS.forEach((pack, index) => {
      const total = pack.price + cost[Math.max(0, u - pack.gb / 10)]
      if (total < cost[u]) {
        cost[u] = total
        pick[u] = index
      }
    })
  }

  const counts = new Map<number, number>()
  for (let u = units; u > 0; u -= SMARTPROXY_PACKS[pick[u]].gb / 10) {
    counts.set(pick[u], (counts.get(pick[u]) ?? 0) + 1)
  }
  const label = [...counts.entries()]
    .sort(([a], [b]) => b - a)
    .map(([index, count]) => {
      const name = SMARTPROXY_PACKS[index].label
      return count > 1 ? `${count} × ${name}` : name
    })
    .join(" + ")

  return toQuote(gb, cost[units], `${label} traffic`)
}

function quoteOxylabs(gb: number): Quote {
  return cheapestQuote(
    OXYLABS_PLANS.map(({ name, price, rate }) => {
      const includedGb = price / rate
      const extraGb = Math.max(0, gb - includedGb)
      return toQuote(
        gb,
        price + extraGb * rate,
        extraGb > 0
          ? `${name} $${price} + top-up at about $${rate.toFixed(2)}/GB`
          : `${name} plan ($${price}/mo)`
      )
    })
  )
}

function quoteBrightData(gb: number): Quote {
  const quotes = [
    toQuote(
      gb,
      gb * BRIGHTDATA_PAYG_RATE,
      `Pay-as-you-go list price ($${BRIGHTDATA_PAYG_RATE}/GB)`
    ),
  ]
  for (const plan of BRIGHTDATA_PLANS) {
    quotes.push(
      toQuote(
        gb,
        Math.max(plan.price, gb * plan.rate),
        `${plan.label} at the $${plan.rate}/GB list rate`
      )
    )
  }
  return cheapestQuote(quotes)
}

function quoteWebshare(gb: number): Quote {
  const covering = WEBSHARE_PLANS.find((plan) => plan.gb >= gb)
  const lower = [...WEBSHARE_PLANS].reverse().find((plan) => plan.gb <= gb)
  const quotes: Quote[] = []
  if (covering) quotes.push(toQuote(gb, covering.price, covering.label))
  if (lower && lower.gb < gb) {
    const rate = lower.price / lower.gb
    quotes.push(toQuote(gb, gb * rate, `About $${rate.toFixed(2)}/GB`))
  }
  return cheapestQuote(quotes)
}

/**
 * One-time order rates. IPRoyal publishes no rate between 10 GB and 10 TB, so
 * those volumes use the 10 GB rate, which is the most they should cost.
 */
const IPROYAL_RATES = [
  { minGb: 10000, rate: 1.84 },
  { minGb: 10, rate: 5.51 },
  { minGb: 2, rate: 6.25 },
  { minGb: 1, rate: 7.35 },
] as const

function quoteIproyal(gb: number): Quote {
  const tier =
    IPROYAL_RATES.find((item) => gb >= item.minGb) ??
    IPROYAL_RATES[IPROYAL_RATES.length - 1]
  return toQuote(
    gb,
    gb * tier.rate,
    gb > 10 && gb < 10000
      ? `At most: the published 10 GB rate of $${tier.rate.toFixed(2)}/GB`
      : `One-time order at $${tier.rate.toFixed(2)}/GB`
  )
}

export function estimateGbFromRequests(
  requestsPerMonth: number,
  payloadKb: number
): number {
  const gb = (requestsPerMonth * payloadKb) / (1024 * 1024)
  return Math.max(1, Math.ceil(gb * 10) / 10)
}

export function calculateProxyCosts(
  baseGbInput: number,
  retryPercent: number
): ProxyEstimate {
  const baseGb = Math.max(1, baseGbInput)
  const retryGb = round2(baseGb * (Math.max(0, retryPercent) / 100))
  const billableGb = Math.max(1, Math.ceil(baseGb + retryGb))

  const rows: ProxyQuoteRow[] = [
    {
      id: "webshare",
      name: "Webshare",
      poolSize: "80M+ IPs",
      billing: "Monthly plan",
      rollover: "Monthly reset",
      ...quoteWebshare(billableGb),
    },
    {
      id: "smartproxy",
      name: "SmartProxy",
      poolSize: "100M+ IPs",
      billing: "Traffic packs",
      rollover: "30 days",
      isOneTime: true,
      ...quoteSmartproxy(billableGb),
    },
    {
      id: "iproyal",
      name: "IPRoyal",
      poolSize: "64M+ IPs",
      billing: "Pay as you go",
      rollover: "Never expires",
      isOneTime: true,
      ...quoteIproyal(billableGb),
    },
    {
      id: "oxylabs",
      name: "Oxylabs",
      poolSize: "175M+ IPs",
      billing: "Monthly credits",
      rollover: "Monthly reset",
      ...quoteOxylabs(billableGb),
    },
    {
      id: "brightdata",
      name: "Bright Data",
      poolSize: "400M+ IPs",
      billing: "Plan or pay as you go",
      rollover: "Plan dependent",
      ...quoteBrightData(billableGb),
    },
  ]

  rows.sort((a, b) => a.totalCost - b.totalCost)

  const cheapest = rows[0]
  const brightData =
    rows.find((r) => r.id === "brightdata") ?? rows[rows.length - 1]
  const savingsVsBrightData = round2(
    Math.max(0, brightData.totalCost - cheapest.totalCost)
  )
  const savingsPercent =
    brightData.totalCost > 0
      ? Math.round((savingsVsBrightData / brightData.totalCost) * 100)
      : 0

  return {
    baseGb: round2(baseGb),
    retryGb,
    billableGb,
    rows,
    cheapest,
    brightData,
    savingsVsBrightData,
    savingsPercent,
  }
}
