import { ArrowUpRightIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import type { CollectionPage, WithContext } from "schema-dts"

import { SITE_INFO } from "@/config/site"
import { pageAlternates, socialMetadata } from "@/lib/social-metadata"

import { calculateEditorCosts } from "./ai-podcast-video-editor-cost-calculator/pricing"
import { calculateApifyCosts } from "./apify-cost-calculator/pricing"
import { quote } from "./newsletter-cost-calculator/pricing"
import { calculateProxyCosts } from "./residential-proxy-cost-calculator/pricing"

const TOOLS_DESCRIPTION =
  "Free interactive cost calculators for developers and creators. Compare Apify plans, residential proxies, AI video editors, and newsletter bills. No signup."

export const metadata: Metadata = {
  title: { absolute: "Free Developer & Creator Cost Calculators (2027)" },
  description: TOOLS_DESCRIPTION,
  alternates: pageAlternates("/tools"),
  ...socialMetadata({
    title: "Free Developer & Creator Cost Calculators (2027)",
    description: TOOLS_DESCRIPTION,
    path: "/tools",
  }),
}

interface ToolPreviewRow {
  label: string
  value: number
  highlight?: boolean
}

interface ToolCardItem {
  href: string
  category: string
  title: string
  description: string
  caption: string
  rows: ToolPreviewRow[]
  maxValue: number
}

function getToolCollectionJsonLd(
  tools: ToolCardItem[]
): WithContext<CollectionPage> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Tools – ${SITE_INFO.name}`,
    description: TOOLS_DESCRIPTION,
    url: `${SITE_INFO.url}/tools`,
    inLanguage: "en-US",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: tools.length,
      itemListElement: tools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_INFO.url}${tool.href}`,
        name: tool.title,
      })),
    },
  }
}

export default function Tools() {
  const { rows: newsletterRows } = quote(10000, 4, 0)
  const proxyEstimate = calculateProxyCosts(100, 0)
  const proxyPreview = proxyEstimate.rows.filter(
    (r) => r.id === "smartproxy" || r.id === "oxylabs" || r.id === "brightdata"
  )
  const editorEstimate = calculateEditorCosts(10, 1, true)
  const editorPreview = editorEstimate.rows.filter(
    (r) => r.id === "async" || r.id === "descript" || r.id === "riverside"
  )

  const apifyPreview = calculateApifyCosts(
    { mode: "store", actorId: "google-maps", results: 25000 },
    false
  ).rows.filter((r) => r.fits)

  const tools: ToolCardItem[] = [
    {
      href: "/tools/apify-cost-calculator",
      category: "Web Scraping",
      title: "Apify pricing calculator (2027)",
      description:
        "Pick an Actor and a monthly volume, or price your own scraper, to see the cost on every Apify plan.",
      caption: "25,000 Google Maps places · monthly billing",
      rows: apifyPreview.map((row, idx) => ({
        label: row.name,
        value: row.total,
        highlight: idx === 0,
      })),
      maxValue: Math.max(...apifyPreview.map((r) => r.total), 1),
    },
    {
      href: "/tools/ai-podcast-video-editor-cost-calculator",
      category: "Video & Podcast",
      title: "AI podcast & video editor cost calculator (2027)",
      description:
        "Compare Async (Podcastle), Descript, Riverside, CapCut Pro, and VEED by monthly hours, team seats, and billing cycle.",
      caption: "10 hrs/mo · 1 seat · 1080p · yearly billing",
      rows: editorPreview.map((row, idx) => ({
        label: row.name,
        value: row.monthlyRate,
        highlight: idx === 0,
      })),
      maxValue: Math.max(...editorPreview.map((r) => r.monthlyRate), 1),
    },
    {
      href: "/tools/residential-proxy-cost-calculator",
      category: "Web Scraping",
      title: "Residential proxy cost calculator (2027)",
      description:
        "Estimate monthly proxy bandwidth from page counts or raw GB, add retry overhead, and compare five providers.",
      caption: "100 GB · published prices, December 2026",
      rows: proxyPreview.map((row, idx) => ({
        label: row.name,
        value: row.totalCost,
        highlight: idx === 0,
      })),
      maxValue: Math.max(...proxyPreview.map((r) => r.totalCost), 1),
    },
    {
      href: "/tools/newsletter-cost-calculator",
      category: "Newsletters",
      title: "Newsletter cost calculator",
      description:
        "See what seven newsletter platforms charge for your list size and check how one extra send affects your bill.",
      caption: "10,000 readers · 4 issues · monthly",
      rows: [newsletterRows[0], newsletterRows[2], newsletterRows[1]].map(
        ([name, cost], idx) => ({
          label: name,
          value: cost ?? 0,
          highlight: idx === 0,
        })
      ),
      maxValue: 139,
    },
  ]

  const countLabel = `${tools.length} ${tools.length === 1 ? "tool" : "tools"}`

  return (
    <div className="min-h-svh">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getToolCollectionJsonLd(tools)).replace(
            /</g,
            "\\u003c"
          ),
        }}
      />

      <div className="screen-line-after flex items-baseline justify-between gap-4 px-4 py-3">
        <div className="flex items-baseline gap-2.5">
          <h1 className="text-3xl leading-none font-semibold tracking-tight">
            Tools
          </h1>
          <span className="rounded-full border border-edge bg-muted/50 px-2.5 py-0.5 font-mono text-xs text-muted-foreground tabular-nums">
            {countLabel}
          </span>
        </div>
        <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
          Free · No signup
        </span>
      </div>

      <div className="screen-line-after px-4 py-3">
        <p className="font-mono text-sm text-balance text-muted-foreground">
          Free interactive calculators for developers and creators. Pick a tool
          below to estimate real costs without creating an account.
        </p>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-2">
        {tools.map((tool, index) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group flex flex-col justify-between gap-5 rounded-2xl border border-edge bg-background p-5 transition-colors hover:border-orange-400 focus-visible:outline-2 focus-visible:outline-orange-500"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-muted-foreground tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-edge">/</span>
                  <span className="rounded-md border border-edge bg-muted/40 px-2 py-0.5 text-muted-foreground">
                    {tool.category}
                  </span>
                </div>
                <ArrowUpRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-orange-400" />
              </div>

              <div>
                <h2 className="text-xl leading-snug font-semibold tracking-tight group-hover:text-orange-400">
                  {tool.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {tool.description}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <figure className="space-y-2.5 rounded-xl border border-edge/70 bg-muted/25 p-3.5 text-xs tabular-nums">
                <figcaption className="font-mono text-[11px] text-muted-foreground">
                  {tool.caption}
                </figcaption>
                {tool.rows.map((row) => (
                  <div key={row.label}>
                    <div className="mb-1 flex justify-between gap-2">
                      <span className="truncate">{row.label}</span>
                      <strong>${row.value}</strong>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted">
                      <div
                        className={
                          row.highlight
                            ? "h-full rounded-full bg-orange-400"
                            : "h-full rounded-full bg-foreground/45"
                        }
                        style={{
                          width: (row.value / tool.maxValue) * 100 + "%",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </figure>

              <div className="flex items-center justify-between pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background transition-colors group-hover:bg-orange-400 group-hover:text-black">
                  Open calculator
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Interactive
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
