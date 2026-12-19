import type { Metadata } from "next"
import Link from "next/link"

import { quote } from "./newsletter-cost-calculator/pricing"

export const metadata: Metadata = {
  title: "Free tools for newsletter writers",
  description:
    "Compare newsletter bills by subscriber count and send frequency. Free, no signup required.",
  alternates: { canonical: "/tools" },
}
export default function Tools() {
  const { rows } = quote(10000, 4, 0)
  return (
    <article className="px-5 py-9 sm:px-8">
      <h1 className="text-4xl font-semibold tracking-tight">Tools</h1>
      <p className="mt-2 text-muted-foreground">
        Free to use. No signup, no email address.
      </p>
      <Link
        href="/tools/newsletter-cost-calculator"
        className="group my-8 grid items-center gap-7 rounded-2xl border border-edge p-5 hover:border-orange-400 focus-visible:outline-2 focus-visible:outline-orange-500 sm:grid-cols-2 sm:p-7"
      >
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Newsletter cost calculator
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            See what seven platforms charge for your list. Try sending one more
            issue and see if your bill changes.
          </p>
          <span className="mt-5 inline-block rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background group-hover:bg-orange-400 group-hover:text-black">
            Open calculator
          </span>
        </div>
        <figure className="space-y-3 text-sm tabular-nums">
          <figcaption className="text-xs text-muted-foreground">
            10,000 readers · 4 issues · monthly billing
          </figcaption>
          {[rows[0], rows[2], rows[1]].map(([name, cost], i) => (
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
          ))}
        </figure>
      </Link>
      <Link
        className="text-sm underline underline-offset-4"
        href="/blog/mailcheap-vs-mailchimp-beehiiv-pricing"
      >
        When is it worth switching from beehiiv to MailCheap?
      </Link>
    </article>
  )
}
