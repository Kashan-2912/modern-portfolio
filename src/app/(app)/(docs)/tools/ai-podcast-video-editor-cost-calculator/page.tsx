import type { Metadata } from "next"
import Link from "next/link"

import { SITE_INFO } from "@/config/site"
import { pageAlternates, socialMetadata } from "@/lib/social-metadata"

import { EditorCostCalculator } from "./calculator"

const title = "AI Podcast & Video Editor Cost Calculator (2027)"
const description =
  "Compare 2027 monthly and annual costs across Async (Podcastle), Descript, Riverside, CapCut Pro, and VEED by monthly hours and team seats. Free, no signup."
const path = "/tools/ai-podcast-video-editor-cost-calculator"

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: pageAlternates(path),
  ...socialMetadata({ title, description, path, image: "/blogs/best-descript-alternatives.jpg" }),
}

export default function Page() {
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "AI Podcast & Video Editor Cost Calculator (2027)",
    description,
    url: SITE_INFO.url + path,
    applicationCategory: "MultimediaApplication",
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
          AI podcast &amp; video editor cost calculator (2027)
        </h1>
        <p className="text-muted-foreground">
          Enter your monthly recording or editing hours and team seats to
          compare 2027 pricing across Async (Podcastle), Descript, Riverside,
          CapCut Pro, and VEED.
        </p>
      </header>

      <EditorCostCalculator />

      <section className="space-y-4 border-t border-edge pt-6 text-sm leading-relaxed [&_a]:underline [&_a]:underline-offset-4">
        <h2 className="text-xl font-semibold">
          Why podcast and AI video bills jump in 2027
        </h2>
        <p>
          Entry banners rarely reflect what an active weekly show pays once
          4K exports, extra editor seats, or metered media hours kick in.
          Descript charges per seat and counts every uploaded audio or video
          file against your monthly media-hour quota, while Riverside caps
          monthly separate-track downloads by tier.
        </p>

        <h3 className="font-semibold">
          Comparing Async (Podcastle), Descript, and Riverside
        </h3>
        <p>
          The cheapest tool depends on your export quality, hours, and team size.
          On yearly billing, one person recording about 10 hours a month pays
          about $10 for VEED Creator, $16 for Descript Hobbyist, $24 for Async
          Pro, and $24 for Riverside Pro. Only the last two include 4K at that
          price. Read the full{" "}
          <Link href="/blog/best-descript-alternatives">
            Best Descript Alternatives (2027)
          </Link>{" "}
          guide and the{" "}
          <Link href="/blog/best-riverside-alternatives">
            Best Riverside Alternatives &amp; Podcastle vs Descript (2027)
          </Link>{" "}
          comparison for features and limits.
        </p>

        <h3 className="font-semibold">
          What about free alternatives and post-export scheduling?
        </h3>
        <p>
          If you prefer $0/month local editing with no cloud hour limits,
          DaVinci Resolve Free (video) and Audacity + Whisper (audio) eliminate
          subscriptions altogether. Once your finished 4K videos and short clips
          are exported, you can queue YouTube, Shorts, LinkedIn, and X posts in
          one flat-rate calendar with{" "}
          <Link href="/projects/cadenzo">Cadenzo</Link>.
        </p>
      </section>
    </article>
  )
}
