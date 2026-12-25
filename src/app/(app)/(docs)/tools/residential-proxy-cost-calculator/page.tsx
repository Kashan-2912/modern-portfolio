import type { Metadata } from "next"
import Link from "next/link"

import { SITE_INFO } from "@/config/site"
import { pageAlternates, socialMetadata } from "@/lib/social-metadata"

import { ResidentialProxyCalculator } from "./calculator"

const title = "Residential Proxy Cost Calculator (2027): 5 Providers"
const description =
  "Calculate residential proxy bandwidth and compare 2027 monthly costs across Bright Data, Oxylabs, SmartProxy, IPRoyal, and Webshare. Free, no signup."
const path = "/tools/residential-proxy-cost-calculator"

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: pageAlternates(path),
  ...socialMetadata({ title, description, path, image: "/blogs/best-bright-data-alternatives.jpg" }),
}

export default function Page() {
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Residential Proxy Cost Calculator (2027)",
    description,
    url: SITE_INFO.url + path,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  }

  return (
    <article className="space-y-6 px-4 py-8 sm:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(appSchema).replace(/</g, "\\u003c"),
        }}
      />
      <header className="space-y-3">
        <Link
          href="/tools"
          className="text-sm text-muted-foreground hover:underline"
        >
          ← All tools
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Residential proxy cost calculator (2027)
        </h1>
        <p className="text-muted-foreground">
          Estimate your real monthly bandwidth (including retry overhead) and
          compare 2027 residential proxy pricing across Bright Data, Oxylabs,
          SmartProxy, IPRoyal, and Webshare.
        </p>
      </header>

      <ResidentialProxyCalculator />

      <section className="space-y-4 border-t border-edge pt-6 text-sm leading-relaxed [&_a]:underline [&_a]:underline-offset-4">
        <h2 className="text-xl font-semibold">
          How residential proxy bandwidth math works
        </h2>
        <p>
          Most scraping budgets break because teams only estimate raw HTML size
          and ignore retry traffic. When you calculate monthly proxy bandwidth
          from page counts, the formula is{" "}
          <strong>
            pages × average payload (KB) × (1 + retry rate) ÷ 1,048,576
          </strong>
          . A lightweight JSON API response uses ~150 KB per request, standard
          server-rendered HTML averages ~500 KB, and a full headless Playwright
          browser loading scripts, fonts, and images easily exceeds 2 MB per
          page unless you block media assets.
        </p>

        <h3 className="font-semibold">
          Why retry overhead changes the cheapest provider
        </h3>
        <p>
          A $2/GB proxy pool with a 40% block rate on Cloudflare or Akamai
          effectively costs far more once your workers retry failed requests and
          burn extra compute. That is why comparing real-world pass rates
          alongside headline per-GB pricing matters. Read our full{" "}
          <Link href="/blog/best-bright-data-alternatives">
            2027 Bright Data alternatives guide
          </Link>{" "}
          for Web Unlocker replacements, AI-native scrapers, and self-hosted
          Crawlee or Scrapy setups.
        </p>

        <h3 className="font-semibold">
          Monthly plans vs non-expiring pay-as-you-go traffic
        </h3>
        <p>
          If your scraper runs daily on a predictable schedule, packs from
          SmartProxy (30 days) or monthly plans from Webshare and Oxylabs
          usually cost less per GB. If your jobs are irregular or still in
          development, IPRoyal traffic never expires, so you do not lose unused
          gigabytes. See the trade-offs in the{" "}
          <Link href="/blog/oxylabs-vs-iproyal-vs-smartproxy-web-scraping-ai-agents">
            Oxylabs vs SmartProxy vs IPRoyal comparison
          </Link>
          .
        </p>

        <h3 className="font-semibold">
          When to skip raw proxies for a managed Scraper API or Apify Actor
        </h3>
        <p>
          If your team spends more engineering hours fixing headless browser
          fingerprints and CAPTCHAs than building product features, a managed
          Web Scraper API or turnkey Actor often beats raw proxy billing. You
          can price that option in the{" "}
          <Link href="/tools/apify-cost-calculator">
            Apify pricing calculator
          </Link>
          , or explore{" "}
          <Link href="/blog/how-much-can-developers-earn-from-apify-actors">
            how developers monetize Apify Actors
          </Link>{" "}
          and{" "}
          <Link href="/blog/profitable-apify-actor-ideas-low-competition">
            low-competition Apify Actor ideas
          </Link>{" "}
          if you want to turn your scraping pipelines into recurring revenue.
        </p>
      </section>
    </article>
  )
}
