import type { Metadata } from "next"
import Link from "next/link"

import { quote } from "./newsletter-cost-calculator/pricing"
import { calculateProxyCosts } from "./residential-proxy-cost-calculator/pricing"

export const metadata: Metadata = {
  title: "Free Developer & Creator Cost Calculators (2027)",
  description:
    "Compare residential proxy costs and newsletter platform bills with interactive 2027 calculators. Free, no signup required.",
  alternates: { canonical: "/tools" },
}

export default function Tools() {
  const { rows: newsletterRows } = quote(10000, 4, 0)
  const proxyEstimate = calculateProxyCosts(100, 0, "monthly")
  const proxyPreview = proxyEstimate.rows.filter(
    (r) => r.id === "decodo" || r.id === "oxylabs" || r.id === "brightdata"
  )
  const proxyMax = Math.max(...proxyPreview.map((r) => r.totalCost), 1)

  return (
    <article className="space-y-8 px-5 py-9 sm:px-8">
      <header>
        <h1 className="text-4xl font-semibold tracking-tight">Tools</h1>
        <p className="mt-2 text-muted-foreground">
          Free interactive calculators for developers and creators. No signup,
          no email required.
        </p>
      </header>

      <section className="space-y-3">
        <Link
          href="/tools/residential-proxy-cost-calculator"
          className="group grid items-center gap-7 rounded-2xl border border-edge p-5 hover:border-orange-400 focus-visible:outline-2 focus-visible:outline-orange-500 sm:grid-cols-2 sm:p-7"
        >
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Residential proxy cost calculator (2027)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Estimate monthly proxy bandwidth from page counts or raw GB, add
              retry overhead, and compare five major residential providers side
              by side.
            </p>
            <span className="mt-5 inline-block rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background group-hover:bg-orange-400 group-hover:text-black">
              Open calculator
            </span>
          </div>
          <figure className="space-y-3 text-sm tabular-nums">
            <figcaption className="text-xs text-muted-foreground">
              100 GB · monthly tiers · 2027 published rates
            </figcaption>
            {proxyPreview.map((row, i) => (
              <div key={row.id}>
                <div className="mb-1 flex justify-between gap-2">
                  <span>{row.name}</span>
                  <strong>${row.totalCost}</strong>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className={
                      i === 0
                        ? "h-full rounded-full bg-orange-400"
                        : "h-full rounded-full bg-foreground/45"
                    }
                    style={{ width: (row.totalCost / proxyMax) * 100 + "%" }}
                  />
                </div>
              </div>
            ))}
          </figure>
        </Link>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link
            className="underline underline-offset-4"
            href="/blog/best-bright-data-alternatives"
          >
            Best Bright Data alternatives for web scraping &amp; AI (2027)
          </Link>
          <Link
            className="underline underline-offset-4"
            href="/blog/oxylabs-vs-iproyal-vs-smartproxy-web-scraping-ai-agents"
          >
            Oxylabs vs Decodo vs IPRoyal 2027 review
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <Link
          href="/tools/newsletter-cost-calculator"
          className="group grid items-center gap-7 rounded-2xl border border-edge p-5 hover:border-orange-400 focus-visible:outline-2 focus-visible:outline-orange-500 sm:grid-cols-2 sm:p-7"
        >
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Newsletter cost calculator
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              See what seven platforms charge for your list. Try sending one
              more issue and see if your bill changes.
            </p>
            <span className="mt-5 inline-block rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background group-hover:bg-orange-400 group-hover:text-black">
              Open calculator
            </span>
          </div>
          <figure className="space-y-3 text-sm tabular-nums">
            <figcaption className="text-xs text-muted-foreground">
              10,000 readers · 4 issues · monthly billing
            </figcaption>
            {[newsletterRows[0], newsletterRows[2], newsletterRows[1]].map(
              ([name, cost], i) => (
                <div key={name}>
                  <div className="mb-1 flex justify-between gap-2">
                    <span>{name}</span>
                    <strong>${cost}</strong>
                  </div>
                  <div className="h-2 rounded-full bg-muted">
                    <div
                      className={
                        i === 0
                          ? "h-full rounded-full bg-orange-400"
                          : "h-full rounded-full bg-foreground/45"
                      }
                      style={{ width: ((cost ?? 0) / 139) * 100 + "%" }}
                    />
                  </div>
                </div>
              )
            )}
          </figure>
        </Link>
        <Link
          className="inline-block text-sm underline underline-offset-4"
          href="/blog/mailcheap-vs-mailchimp-beehiiv-pricing"
        >
          When is it worth switching from beehiiv to MailCheap?
        </Link>
      </section>
    </article>
  )
}
