/** Month the published prices below were last compared with vendor pages. */
export const EDITOR_PRICES_CHECKED = "December 2026"

export type EditorProviderId =
  | "async"
  | "descript"
  | "riverside"
  | "capcut"
  | "veed"

export interface EditorQuoteRow {
  id: EditorProviderId
  name: string
  planName: string
  exportSpec: string
  meteringNote: string
  monthlyRate: number
  annualTotal: number
  /** Set when the workload is larger than the biggest published plan. */
  limitNote?: string
}

export interface EditorCostEstimate {
  hoursPerMonth: number
  seats: number
  annualBilling: boolean
  rows: EditorQuoteRow[]
  cheapest: EditorQuoteRow
  descript: EditorQuoteRow
  savingsVsDescript: number
  savingsPercent: number
}

interface Workload {
  hours: number
  seats: number
  annual: boolean
  needs4k: boolean
}

type Quote = Omit<EditorQuoteRow, "annualTotal">

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/** Essentials: 2 recording hours, 1080p. Pro: 20 hours, 4K. Teams: 50 hours. */
function quoteAsync({ hours, seats, annual, needs4k }: Workload): Quote {
  const base = { id: "async", name: "Async (Podcastle)" } as const

  if (seats > 1 || hours > 20) {
    return {
      ...base,
      planName: seats > 1 ? `Teams × ${seats}` : "Teams",
      exportSpec: "Up to 4K",
      meteringNote: "50 recording hrs/mo",
      monthlyRate: round2((annual ? 49.99 : 84.99) * seats),
      ...(hours > 50 && {
        limitNote: "Over the 50 recording hours in Teams. Ask about Business.",
      }),
    }
  }
  if (needs4k || hours > 2) {
    return {
      ...base,
      planName: "Pro",
      exportSpec: "Up to 4K",
      meteringNote: "20 recording hrs/mo",
      monthlyRate: annual ? 23.99 : 39.99,
    }
  }
  return {
    ...base,
    planName: "Essentials",
    exportSpec: "1080p",
    meteringNote: "2 multitrack hrs/mo",
    monthlyRate: annual ? 11.99 : 19.99,
  }
}

function quoteDescript({ hours, seats, annual, needs4k }: Workload): Quote {
  const hoursPerSeat = hours / seats
  const base = { id: "descript", name: "Descript" } as const
  const plan = (name: string) => (seats > 1 ? `${name} × ${seats}` : name)

  if (hoursPerSeat > 30 || seats > 3) {
    return {
      ...base,
      planName: plan("Business"),
      exportSpec: "Up to 4K",
      meteringNote: "40 media hrs/seat",
      monthlyRate: round2((annual ? 50 : 65) * seats),
      ...((hoursPerSeat > 40 || seats > 5) && {
        limitNote:
          "Over the published Business limits. Ask about extra hours or Enterprise.",
      }),
    }
  }
  if (needs4k || hoursPerSeat > 10 || seats > 1) {
    return {
      ...base,
      planName: plan("Creator"),
      exportSpec: "Up to 4K",
      meteringNote: "30 media hrs/seat",
      monthlyRate: round2((annual ? 24 : 35) * seats),
    }
  }
  return {
    ...base,
    planName: "Hobbyist",
    exportSpec: "1080p",
    meteringNote: "10 media hrs/mo",
    monthlyRate: annual ? 16 : 24,
  }
}

/** Priced per account. Plans differ by studios and separate-track hours. */
function quoteRiverside({ hours, seats, annual }: Workload): Quote {
  const base = {
    id: "riverside",
    name: "Riverside",
    exportSpec: "Up to 4K",
  } as const

  if (hours > 20 || seats > 2) {
    return {
      ...base,
      planName: "Webinar (3 studios)",
      meteringNote: "25 track download hrs/mo",
      monthlyRate: annual ? 79 : 99,
      ...((hours > 25 || seats > 3) && {
        limitNote: "Over the published Webinar limits. Ask about Business.",
      }),
    }
  }
  if (hours > 15 || seats > 1) {
    return {
      ...base,
      planName: "Grow (2 studios)",
      meteringNote: "20 track download hrs/mo",
      monthlyRate: annual ? 34 : 39,
    }
  }
  return {
    ...base,
    planName: "Pro (1 studio)",
    meteringNote: "15 track download hrs/mo",
    monthlyRate: annual ? 24 : 29,
  }
}

function quoteCapCut({ seats, annual }: Workload): Quote {
  return {
    id: "capcut",
    name: "CapCut Pro",
    planName: seats > 1 ? `Pro × ${seats} (US price)` : "Pro (US price)",
    exportSpec: "Up to 4K",
    meteringNote: "1,200 AI credits/mo",
    monthlyRate: round2((annual ? 15 : 19.99) * seats),
  }
}

function quoteVeed({ seats, annual, needs4k }: Workload): Quote {
  const plan = needs4k ? "Pro" : "Creator"
  const perSeat = needs4k ? (annual ? 22 : 44) : annual ? 10 : 20
  return {
    id: "veed",
    name: "VEED",
    planName: seats > 1 ? `${plan} × ${seats}` : plan,
    exportSpec: needs4k ? "Up to 4K" : "1080p",
    meteringNote: "Priced per user",
    monthlyRate: perSeat * seats,
  }
}

export function calculateEditorCosts(
  hoursInput: number,
  seatsInput: number,
  annualBilling: boolean,
  needs4k = false
): EditorCostEstimate {
  const hoursPerMonth = Math.max(1, Math.min(100, Math.round(hoursInput || 1)))
  const seats = Math.max(1, Math.min(20, Math.round(seatsInput || 1)))
  const workload: Workload = {
    hours: hoursPerMonth,
    seats,
    annual: annualBilling,
    needs4k,
  }

  const rows: EditorQuoteRow[] = [
    quoteAsync(workload),
    quoteDescript(workload),
    quoteRiverside(workload),
    quoteCapCut(workload),
    quoteVeed(workload),
  ].map((quote) => ({ ...quote, annualTotal: round2(quote.monthlyRate * 12) }))

  // Plans that do not cover the workload go last, whatever they cost.
  rows.sort(
    (a, b) =>
      Number(Boolean(a.limitNote)) - Number(Boolean(b.limitNote)) ||
      a.monthlyRate - b.monthlyRate
  )

  const cheapest = rows[0]
  const descript =
    rows.find((r) => r.id === "descript") ?? rows[rows.length - 1]
  const savingsVsDescript = round2(
    Math.max(0, descript.monthlyRate - cheapest.monthlyRate)
  )
  const savingsPercent =
    descript.monthlyRate > 0
      ? Math.round((savingsVsDescript / descript.monthlyRate) * 100)
      : 0

  return {
    hoursPerMonth,
    seats,
    annualBilling,
    rows,
    cheapest,
    descript,
    savingsVsDescript,
    savingsPercent,
  }
}
