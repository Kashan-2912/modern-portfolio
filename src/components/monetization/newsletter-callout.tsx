"use client"

import { ArrowUpRightIcon, CalendarIcon, MailIcon } from "lucide-react"
import { usePathname } from "next/navigation"

import { CALENDLY, NEWSLETTER } from "@/config/affiliates"
import { trackEvent } from "@/lib/events"

export interface NewsletterCalloutProps {
  context?: string
  serviceNote?: string
  serviceSlug?: string
}

/**
 * Restrained end-of-article footer linking to "The Art of Visibility" newsletter
 * and, when relevant to the topic, a quiet engineering architecture call link.
 */
export function NewsletterCallout({
  context,
  serviceNote,
  serviceSlug,
}: NewsletterCalloutProps) {
  const pathname = usePathname()

  return (
    <aside className="not-prose mt-8 rounded-xl border border-edge bg-background p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-mono text-xs font-medium text-muted-foreground">
            <MailIcon className="size-3.5" />
            <span>Newsletter · {NEWSLETTER.name}</span>
          </div>
          <p className="text-sm leading-relaxed text-foreground">
            {context ?? NEWSLETTER.tagline}
          </p>
        </div>

        <a
          href={NEWSLETTER.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            trackEvent({
              name: "newsletter_click",
              properties: {
                page: pathname || "/",
                source: "article_callout",
              },
            })
          }}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-edge bg-muted/40 px-3 py-2 font-mono text-xs font-medium text-foreground transition-colors hover:bg-accent"
        >
          Read on Substack
          <ArrowUpRightIcon className="size-3.5 text-muted-foreground" />
        </a>
      </div>

      {serviceNote && (
        <div className="mt-4 flex flex-col justify-between gap-2 border-t border-edge pt-3 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {serviceNote}
          </p>
          <a
            href={CALENDLY.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackEvent({
                name: "service_cta_click",
                properties: {
                  service: serviceSlug ?? "architecture_call",
                  page: pathname || "/",
                },
              })
            }}
            className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-medium text-foreground underline decoration-edge underline-offset-4 transition-colors hover:decoration-foreground"
          >
            <CalendarIcon className="size-3 text-muted-foreground" />
            <span>{CALENDLY.label}</span>
            <ArrowUpRightIcon className="size-3 text-muted-foreground" />
          </a>
        </div>
      )}
    </aside>
  )
}
