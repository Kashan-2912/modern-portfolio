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

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function quoteAsync(
  hours: number,
  seats: number,
  annual: boolean
): EditorQuoteRow {
  const needsPro = hours > 10 || seats > 1
  const perSeat = needsPro ? (annual ? 23.99 : 30) : annual ? 11.99 : 15
  const monthlyRate = round2(perSeat * seats)
  return {
    id: "async",
    name: "Async (Podcastle)",
    planName: needsPro
      ? seats > 1
        ? `Pro / Team (${seats} seats)`
        : "Pro (4K + AI Suite)"
      : "Essentials / Storyteller",
    exportSpec: needsPro ? "Up to 4K" : "1080p HD",
    meteringNote: "Chat AI + 4K Podcast Studio",
    monthlyRate,
    annualTotal: round2(monthlyRate * 12),
  }
}

function quoteDescript(
  hours: number,
  seats: number,
  annual: boolean
): EditorQuoteRow {
  const hoursPerSeat = hours / seats
  let planName = "Hobbyist (10 hrs)"
  let exportSpec = "1080p HD"
  let perSeat = annual ? 16 : 24

  if (hoursPerSeat > 30 || seats > 3) {
    planName = "Business (40 hrs/seat)"
    exportSpec = "4K UHD"
    perSeat = annual ? 50 : 65
  } else if (hoursPerSeat > 10 || seats > 1) {
    planName = "Creator (30 hrs/seat)"
    exportSpec = "4K UHD"
    perSeat = annual ? 24 : 35
  }

  const monthlyRate = round2(perSeat * seats)
  return {
    id: "descript",
    name: "Descript",
    planName: seats > 1 ? `${planName} × ${seats}` : planName,
    exportSpec,
    meteringNote: "Media hours + AI credits",
    monthlyRate,
    annualTotal: round2(monthlyRate * 12),
  }
}

function quoteRiverside(
  hours: number,
  seats: number,
  annual: boolean
): EditorQuoteRow {
  let planName = "Pro (15 hrs)"
  let monthlyRate = annual ? 24 : 35

  if (hours > 20 || seats > 2) {
    const extraSeats = Math.max(0, seats - 3)
    planName = seats > 3 ? `Webinar / Team (${seats} seats)` : "Webinar (25 hrs)"
    monthlyRate = (annual ? 79 : 99) + extraSeats * (annual ? 25 : 35)
  } else if (hours > 15 || seats > 1) {
    planName = "Grow (20 hrs)"
    monthlyRate = annual ? 34 : 45
  }

  return {
    id: "riverside",
    name: "Riverside.fm",
    planName,
    exportSpec: "Up to 4K local",
    meteringNote: "Track download hour cap",
    monthlyRate: round2(monthlyRate),
    annualTotal: round2(monthlyRate * 12),
  }
}

function quoteCapCut(
  _hours: number,
  seats: number,
  annual: boolean
): EditorQuoteRow {
  const isTeam = seats > 1
  const perSeat = isTeam ? (annual ? 8.96 : 12.49) : annual ? 15 : 19.99
  const monthlyRate = round2(perSeat * seats)
  return {
    id: "capcut",
    name: "CapCut Pro",
    planName: isTeam ? `Teams (${seats} seats)` : "Pro Individual",
    exportSpec: "Up to 4K",
    meteringNote: "1,200 AI credits/mo",
    monthlyRate,
    annualTotal: round2(monthlyRate * 12),
  }
}

function quoteVeed(
  hours: number,
  seats: number,
  annual: boolean
): EditorQuoteRow {
  const isPro = hours / seats > 10
  const perSeat = isPro ? (annual ? 22 : 45) : annual ? 12 : 25
  const monthlyRate = round2(perSeat * seats)
  return {
    id: "veed",
    name: "VEED.io",
    planName: isPro
      ? seats > 1
        ? `Pro (${seats} seats)`
        : "Pro"
      : seats > 1
        ? `Creator (${seats} seats)`
        : "Creator",
    exportSpec: isPro ? "Up to 4K" : "1080p HD",
    meteringNote: isPro ? "1,500 AI credits/seat" : "500 AI credits/seat",
    monthlyRate,
    annualTotal: round2(monthlyRate * 12),
  }
}

export function calculateEditorCosts(
  hoursInput: number,
  seatsInput: number,
  annualBilling: boolean
): EditorCostEstimate {
  const hoursPerMonth = Math.max(1, Math.min(100, Math.round(hoursInput || 1)))
  const seats = Math.max(1, Math.min(20, Math.round(seatsInput || 1)))

  const rows: EditorQuoteRow[] = [
    quoteAsync(hoursPerMonth, seats, annualBilling),
    quoteDescript(hoursPerMonth, seats, annualBilling),
    quoteRiverside(hoursPerMonth, seats, annualBilling),
    quoteCapCut(hoursPerMonth, seats, annualBilling),
    quoteVeed(hoursPerMonth, seats, annualBilling),
  ]

  rows.sort((a, b) => a.monthlyRate - b.monthlyRate)

  const cheapest = rows[0]
  const descript = rows.find((r) => r.id === "descript") ?? rows[rows.length - 1]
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
