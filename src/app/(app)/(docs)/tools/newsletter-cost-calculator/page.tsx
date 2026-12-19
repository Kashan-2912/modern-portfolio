import type { Metadata } from "next"
import Link from "next/link"

import { SITE_INFO } from "@/config/site"

import { Calculator } from "./calculator"

const title = "Newsletter Platform Cost Calculator | MailCheap vs 6 Rivals"
const description =
  "Compare MailCheap, beehiiv, Mailchimp, Kit, Substack, MailerLite and Flodesk by list size. See what one more issue costs and compare annual bills."
const path = "/tools/newsletter-cost-calculator"

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: {
    title,
    description,
    url: path,
    images: ["/blogs/mailcheap-costs.png"],
  },
}
export default function Page() {
  const app = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Newsletter platform cost calculator",
    description,
    url: SITE_INFO.url + path,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  }
  return (
    <article className="space-y-6 px-4 py-8 sm:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(app).replace(/</g, "\\u003c"),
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
          Newsletter platform cost calculator
        </h1>
        <p className="text-muted-foreground">
          Four issues to 10,000 readers cost{" "}
          <strong className="text-foreground">$39 on MailCheap Growth</strong>,
          $110 on Mailchimp Essentials or $139 on beehiiv Lite with monthly
          billing. Try your busiest month below.
        </p>
      </header>
      <Calculator />
      <section className="space-y-3 border-t border-edge pt-5 text-sm leading-relaxed [&_a]:underline [&_a]:underline-offset-4">
        <h2 className="text-xl font-semibold">How the comparison works</h2>
        <p>
          Readers × issues + extra emails = monthly sends. The calculator picks
          the first <a href="https://mailcheap.ai/pricing">MailCheap plan</a>{" "}
          that covers both sends and active readers. A yearly payment buys 12
          monthly allowances. You can’t pool them.
        </p>
        <h3 className="font-semibold">Comparing Mailchimp prices?</h3>
        <p>
          Try 500, 5,000 or 10,000 contacts for Essentials. At 500, Essentials
          costs $13 a month and MailCheap starts at $19. Check your billable
          contacts and send cap in{" "}
          <a href="https://mailchimp.com/pricing/marketing/">
            Mailchimp’s pricing calculator
          </a>{" "}
          before switching.
        </p>
        <p>
          Check <a href="https://www.beehiiv.com/pricing">beehiiv</a>,{" "}
          <a href="https://kit.com/pricing">Kit</a>,{" "}
          <a href="https://www.mailerlite.com/pricing">MailerLite</a> and{" "}
          <a href="https://flodesk.com/pricing">Flodesk</a> for the latest
          quotes.{" "}
          <Link href="/blog/mailcheap-vs-mailchimp-beehiiv-pricing">
            Read the MailCheap vs beehiiv comparison
          </Link>{" "}
          for the ad revenue break-even point.
        </p>
      </section>
    </article>
  )
}
