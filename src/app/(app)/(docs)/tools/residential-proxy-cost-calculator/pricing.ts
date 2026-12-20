export type BillingMode = "monthly" | "payg"

export interface ProxyQuoteRow {
  id: "webshare" | "decodo" | "iproyal" | "oxylabs" | "brightdata"
  name: string
  poolSize: string
  kyc: string
  rollover: string
  effectiveRate: number
  totalCost: number
  planLabel: string
  isPaygOnly?: boolean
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

interface Tier {
  gb: number
  price: number
  label: string
}

const DECODO_MONTHLY: Tier[] = [
  { gb: 10, price: 35, label: "10 GB plan ($3.50/GB)" },
  { gb: 25, price: 80, label: "25 GB plan ($3.20/GB)" },
  { gb: 50, price: 150, label: "50 GB plan ($3.00/GB)" },
  { gb: 100, price: 275, label: "100 GB plan ($2.75/GB)" },
  { gb: 250, price: 650, label: "250 GB plan ($2.60/GB)" },
  { gb: 500, price: 1250, label: "500 GB plan ($2.50/GB)" },
  { gb: 1000, price: 2000, label: "1 TB plan ($2.00/GB)" },
]

const OXYLABS_MONTHLY: Tier[] = [
  { gb: 5, price: 30, label: "5 GB Micro ($6.00/GB)" },
  { gb: 15, price: 80, label: "15 GB Starter ($5.33/GB)" },
  { gb: 50, price: 225, label: "50 GB Regular ($4.50/GB)" },
  { gb: 100, price: 400, label: "100 GB Scale ($4.00/GB)" },
  { gb: 250, price: 875, label: "250 GB Business ($3.50/GB)" },
  { gb: 500, price: 1500, label: "500 GB Enterprise ($3.00/GB)" },
  { gb: 1000, price: 2500, label: "1 TB Enterprise ($2.50/GB)" },
]

const BRIGHTDATA_MONTHLY: Tier[] = [
  { gb: 10, price: 58, label: "10 GB tier ($5.80/GB)" },
  { gb: 50, price: 250, label: "50 GB tier ($5.00/GB)" },
  { gb: 100, price: 430, label: "100 GB tier ($4.30/GB)" },
  { gb: 250, price: 950, label: "250 GB tier ($3.80/GB)" },
  { gb: 500, price: 1750, label: "500 GB tier ($3.50/GB)" },
  { gb: 1000, price: 2500, label: "1 TB Enterprise ($2.50/GB)" },
]

const WEBSHARE_MONTHLY: Tier[] = [
  { gb: 1, price: 3.5, label: "1 GB Starter ($3.50/GB)" },
  { gb: 10, price: 28, label: "10 GB plan ($2.80/GB)" },
  { gb: 50, price: 120, label: "50 GB plan ($2.40/GB)" },
  { gb: 100, price: 225, label: "100 GB plan ($2.25/GB)" },
  { gb: 250, price: 500, label: "250 GB plan ($2.00/GB)" },
  { gb: 500, price: 900, label: "500 GB plan ($1.80/GB)" },
  { gb: 1000, price: 1500, label: "1 TB plan ($1.50/GB)" },
]

function quoteFromMonthlyTiers(
  gb: number,
  tiers: Tier[],
  paygRate: number
): { totalCost: number; effectiveRate: number; planLabel: string } {
  const candidates: Array<{
    totalCost: number
    effectiveRate: number
    planLabel: string
  }> = [
    {
      totalCost: round2(gb * paygRate),
      effectiveRate: round2(paygRate),
      planLabel: `PAYG ($${paygRate.toFixed(2)}/GB)`,
    },
  ]

  const coveringTier = tiers.find((t) => t.gb >= gb)
  if (coveringTier) {
    candidates.push({
      totalCost: round2(coveringTier.price),
      effectiveRate: round2(coveringTier.price / gb),
      planLabel: coveringTier.label,
    })
  }

  let lowerTier: Tier | undefined
  for (const tier of tiers) {
    if (tier.gb <= gb) lowerTier = tier
  }

  if (lowerTier) {
    const tierRate = lowerTier.price / lowerTier.gb
    const extraGb = gb - lowerTier.gb
    const total = round2(lowerTier.price + extraGb * tierRate)
    candidates.push({
      totalCost: total,
      effectiveRate: round2(total / gb),
      planLabel:
        extraGb === 0
          ? lowerTier.label
          : `${lowerTier.gb} GB plan + ${extraGb} GB extra ($${tierRate.toFixed(2)}/GB)`,
    })
  }

  candidates.sort((a, b) => a.totalCost - b.totalCost)
  return candidates[0]
}

function iproyalPaygRate(gb: number): { rate: number; label: string } {
  if (gb >= 5000) return { rate: 1.75, label: "Bulk 5 TB+ PAYG ($1.75/GB)" }
  if (gb >= 1000) return { rate: 2.2, label: "Bulk 1 TB PAYG ($2.20/GB)" }
  if (gb >= 500) return { rate: 2.75, label: "500 GB PAYG ($2.75/GB)" }
  if (gb >= 250) return { rate: 3.3, label: "250 GB PAYG ($3.30/GB)" }
  if (gb >= 100) return { rate: 3.85, label: "100 GB PAYG ($3.85/GB)" }
  if (gb >= 50) return { rate: 4.41, label: "50 GB PAYG ($4.41/GB)" }
  if (gb >= 10) return { rate: 5.51, label: "10 GB PAYG ($5.51/GB)" }
  if (gb >= 2) return { rate: 6.45, label: "Small PAYG ($6.45/GB)" }
  return { rate: 7.35, label: "1 GB PAYG ($7.35/GB)" }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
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
  retryPercent: number,
  billingMode: BillingMode
): ProxyEstimate {
  const baseGb = Math.max(1, baseGbInput)
  const retryMultiplier = Math.max(0, retryPercent) / 100
  const retryGb = round2(baseGb * retryMultiplier)
  const billableGb = Math.max(1, Math.ceil(baseGb + retryGb))

  const decodoQuote =
    billingMode === "payg"
      ? {
          totalCost: round2(billableGb * 4.0),
          effectiveRate: 4.0,
          planLabel: "PAYG ($4.00/GB)",
        }
      : quoteFromMonthlyTiers(billableGb, DECODO_MONTHLY, 4.0)

  const oxylabsQuote =
    billingMode === "payg"
      ? {
          totalCost: round2(billableGb * 8.0),
          effectiveRate: 8.0,
          planLabel: "PAYG ($8.00/GB)",
        }
      : quoteFromMonthlyTiers(billableGb, OXYLABS_MONTHLY, 8.0)

  const brightDataQuote =
    billingMode === "payg"
      ? {
          totalCost: round2(billableGb * 8.0),
          effectiveRate: 8.0,
          planLabel: "PAYG ($8.00/GB)",
        }
      : quoteFromMonthlyTiers(billableGb, BRIGHTDATA_MONTHLY, 8.0)

  const webshareQuote =
    billingMode === "payg"
      ? {
          totalCost: round2(billableGb * 3.5),
          effectiveRate: 3.5,
          planLabel: "On-demand ($3.50/GB)",
        }
      : quoteFromMonthlyTiers(billableGb, WEBSHARE_MONTHLY, 3.5)

  const iproyalTier = iproyalPaygRate(billableGb)
  const iproyalQuote = {
    totalCost: round2(billableGb * iproyalTier.rate),
    effectiveRate: iproyalTier.rate,
    planLabel: iproyalTier.label,
  }

  const rows: ProxyQuoteRow[] = [
    {
      id: "webshare",
      name: "Webshare",
      poolSize: "80M+ IPs",
      kyc: "None",
      rollover: "Monthly reset",
      ...webshareQuote,
    },
    {
      id: "decodo",
      name: "Decodo (Smartproxy)",
      poolSize: "115M+ IPs",
      kyc: "Instant self-serve",
      rollover: billingMode === "payg" ? "12-mo PAYG" : "Monthly reset",
      ...decodoQuote,
    },
    {
      id: "iproyal",
      name: "IPRoyal",
      poolSize: "64M+ IPs",
      kyc: "Instant self-serve",
      rollover: "Never expires",
      isPaygOnly: true,
      ...iproyalQuote,
    },
    {
      id: "oxylabs",
      name: "Oxylabs",
      poolSize: "175M+ IPs",
      kyc: "Low (self-serve)",
      rollover: "Monthly reset",
      ...oxylabsQuote,
    },
    {
      id: "brightdata",
      name: "Bright Data",
      poolSize: "400M+ claimed",
      kyc: "Strict KYC review",
      rollover: billingMode === "payg" ? "PAYG credits" : "Monthly reset",
      ...brightDataQuote,
    },
  ]

  rows.sort((a, b) => a.totalCost - b.totalCost)

  const cheapest = rows[0]
  const brightData = rows.find((r) => r.id === "brightdata") ?? rows[rows.length - 1]
  const savingsVsBrightData = round2(Math.max(0, brightData.totalCost - cheapest.totalCost))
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
