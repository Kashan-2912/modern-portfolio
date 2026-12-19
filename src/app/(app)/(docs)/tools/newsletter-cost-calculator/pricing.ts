export const sizes = [
  250, 500, 1000, 2500, 5000, 8000, 10000, 20000, 50000, 100000, 250000, 500000,
  1000000, 2500000,
]
const tiers = [
  ["Starter", 10000, 20000, 19],
  ["Growth", 40000, 75000, 39],
  ["Pro", 100000, 200000, 79],
  ["Scale", 250000, 500000, 149],
  ["Max", 1000000, 2000000, 349],
  ["Ultra", 2500000, 5000000, 799],
] as const

export function quote(readers: number, issues: number, extras: number) {
  const sends = readers * issues + extras
  const tier = tiers.find(([, cap, limit]) => readers <= cap && sends <= limit)
  const at = (prices: Record<number, number>) => prices[readers]
  const rows: [string, number | undefined, number | undefined][] = [
    [
      "MailCheap " + (tier?.[0] ?? ""),
      tier?.[3],
      tier ? (tier[3] * 10) / 12 : undefined,
    ],
    [
      "beehiiv Lite",
      at({ 1000: 59, 10000: 139, 50000: 299 }),
      at({ 1000: 49, 10000: 119, 50000: 249 }),
    ],
    ["Mailchimp Essentials", at({ 500: 13, 5000: 75, 10000: 110 }), undefined],
    ["Mailchimp Standard", at({ 5000: 100, 10000: 135 }), undefined],
    ["Kit Creator", undefined, at({ 1000: 33, 8000: 100, 10000: 139 })],
    [
      "MailerLite Comfort",
      at({ 500: 12, 1000: 19, 2500: 33, 20000: 159 }),
      undefined,
    ],
    ["Flodesk", 46, 38],
  ]
  return { tier, sends, rows }
}
