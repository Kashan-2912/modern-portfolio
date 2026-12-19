"use client"

import { ArrowUpRightIcon, CalendarIcon, MailIcon } from "lucide-react"
import { usePathname } from "next/navigation"

import { CALENDLY, NEWSLETTER } from "@/config/affiliates"
import { trackEvent } from "@/lib/events"
import { cn } from "@/lib/utils"

export interface NewsletterCalloutProps {
  context?: string
  serviceNote?: string
  serviceSlug?: string
  showTopDivider?: boolean
  className?: string
}

const DEFAULT_SERVICE_NOTE =
  "Go from idea to live 0-1 SaaS MVP or autonomous AI agent in under a week. Leave with a concrete build plan, zero sales pitch."

/**
 * Restrained end-of-article / landing card linking to "The Art of Visibility" newsletter
 * and a 30-min Calendly architecture call with an anticlockwise orange edge glow.
 */
export function NewsletterCallout({
  context,
  serviceNote,
  serviceSlug,
  showTopDivider = true,
  className,
}: NewsletterCalloutProps) {
  const pathname = usePathname()

  const card = (
    <div className="newsletter-glow-shell">
      <div aria-hidden className="newsletter-glow-halo" />
      <div aria-hidden className="newsletter-glow-arc" />

      <div className="relative z-1 rounded-[10.5px] bg-background p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-xs font-medium text-muted-foreground">
              <MailIcon className="size-3.5 shrink-0" />
              <span className="truncate">Newsletter · {NEWSLETTER.name}</span>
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
            className="cta-glow-pill w-full sm:w-auto"
          >
            <span aria-hidden className="cta-glow-pill-halo" />
            <span aria-hidden className="cta-glow-pill-arc" />
            <span className="cta-glow-pill-inner px-4 py-2 font-mono text-xs font-medium whitespace-nowrap">
              Read on Substack
              <ArrowUpRightIcon className="size-3.5 text-muted-foreground" />
            </span>
          </a>
        </div>

        <div className="mt-4 flex flex-col items-start gap-2 border-t border-edge pt-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p className="min-w-0 text-xs leading-relaxed text-muted-foreground">
            {serviceNote ?? DEFAULT_SERVICE_NOTE}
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
            className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-medium whitespace-nowrap text-foreground underline decoration-edge underline-offset-4 transition-colors hover:decoration-foreground"
          >
            <CalendarIcon className="size-3.5 shrink-0 text-muted-foreground" />
            <span>{CALENDLY.label}</span>
            <ArrowUpRightIcon className="size-3.5 shrink-0 text-muted-foreground" />
          </a>
        </div>
      </div>
    </div>
  )

  return (
    <aside
      className={cn(
        "not-prose",
        showTopDivider ? "mt-8 border-t border-edge pt-8 pb-2" : "my-0",
        className
      )}
    >
      {card}
    </aside>
  )
}
