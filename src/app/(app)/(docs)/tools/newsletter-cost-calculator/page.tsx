import type { Metadata } from "next"
import Link from "next/link"

import { Calculator } from "./calculator"
export const metadata: Metadata = {
  title: "Newsletter Cost Calculator: Compare 7 Paid Plans",
  description:
    "Compare MailCheap, beehiiv, Mailchimp, Kit, MailerLite and Flodesk by list size. See how a fifth issue changes your MailCheap bill.",
  alternates: { canonical: "/tools/newsletter-cost-calculator" },
  openGraph: {
    title: "Newsletter cost calculator",
    url: "/tools/newsletter-cost-calculator",
    images: ["/blogs/mailcheap-costs.png"],
  },
}
export default function Page() {
  return (
    <article className="space-y-6 px-4 py-8 sm:px-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Newsletter cost calculator
        </h1>
        <p className="text-muted-foreground">
          Move the slider or enter your list size. Compare four issues with five
          to see what an extra Friday costs.
        </p>
      </header>
      <Calculator />
      <p className="text-sm">
        MailCheap must cover both your active readers and monthly sends.{" "}
        <Link
          className="underline underline-offset-4"
          href="/blog/mailcheap-vs-mailchimp-beehiiv-pricing"
        >
          Read the pricing comparison and switching checklist
        </Link>
        .
      </p>
    </article>
  )
}
