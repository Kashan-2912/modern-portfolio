import type { Metadata } from "next"
import Link from "next/link"

import { SITE_INFO } from "@/config/site"
import { pageAlternates, socialMetadata } from "@/lib/social-metadata"

import { ApifyCostCalculator } from "./calculator"

const title = "Apify Pricing Calculator (2027): Cost by Plan"
const description =
  "Estimate your monthly Apify cost for Google Maps, Instagram, TikTok, Amazon, or your own scraper, and see which plan is cheapest. Free, no signup."
const path = "/tools/apify-cost-calculator"

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: pageAlternates(path),
  ...socialMetadata({
    title,
    description,
    path,
    image: "/blogs/apify-pricing.jpg",
  }),
}

export default function Page() {
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Apify Pricing Calculator (2027)",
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
          Apify pricing calculator (2027)
        </h1>
        <p className="text-muted-foreground">
          Choose an Actor and a monthly volume to see what it costs on each Apify
          plan. You can also price a scraper you wrote yourself.
        </p>
      </header>

      <ApifyCostCalculator />

      <section className="space-y-4 border-t border-edge pt-6 text-sm leading-relaxed [&_a]:underline [&_a]:underline-offset-4">
        <h2 className="text-xl font-semibold">How the estimate works</h2>
        <p>
          Your bill is the <strong>plan fee</strong> plus any{" "}
          <strong>usage above the amount included</strong>. Starter costs $19 a
          month and includes $19 of usage. If you use $30, you pay $19 plus $11.
        </p>

        <h3 className="font-semibold">Ready-made Actors</h3>
        <p>
          Most Actors charge for each result, and higher plans pay a lower rate.
          For example, 1,000 Google Maps places cost $4 on Free, $3 on Starter, $2
          on Scale, and $1.50 on Business.
        </p>

        <h3 className="font-semibold">Your own scraper</h3>
        <p>
          You pay for compute units, which are memory in GB multiplied by hours. A
          run with 4 GB of memory for 15 minutes uses one compute unit.
          Residential proxy traffic is billed per GB on top.
        </p>

        <h3 className="font-semibold">When a bigger plan costs less</h3>
        <p>
          A higher plan saves money once the lower rates cover its bigger fee. The{" "}
          <Link href="/blog/apify-pricing">Apify pricing guide</Link> shows those
          points with examples. If Apify looks expensive for your job, compare the{" "}
          <Link href="/blog/apify-alternatives">Apify alternatives</Link> or price
          raw traffic in the{" "}
          <Link href="/tools/residential-proxy-cost-calculator">
            residential proxy cost calculator
          </Link>
          .
        </p>
      </section>
    </article>
  )
}
