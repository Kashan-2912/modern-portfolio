"use client"

import { usePathname } from "next/navigation"

import {
  type AffiliateEntry,
  type AffiliateKey,
  AFFILIATES,
} from "@/config/affiliates"
import { trackEvent } from "@/lib/events"

export interface AffiliateLinkProps {
  id: AffiliateKey
  children?: React.ReactNode
  placement?: string
  fallbackText?: string
  glow?: boolean
  className?: string
}

/**
 * Renders a disclosure-safe external affiliate/partner link with PostHog click tracking.
 * When the partner URL is still TBD (null), renders clean plain text so there are no broken links.
 */
export function AffiliateLink({
  id,
  children,
  placement = "inline",
  fallbackText,
  glow = false,
  className,
}: AffiliateLinkProps) {
  const pathname = usePathname()
  const entry = AFFILIATES[id] as AffiliateEntry

  if (!entry.url) {
    return (
      <span className={className}>
        {children ?? fallbackText ?? entry.name}
      </span>
    )
  }

  const link = (
    <a
      href={entry.url}
      target="_blank"
      rel={
        entry.isAffiliate
          ? "sponsored noopener noreferrer"
          : "noopener noreferrer"
      }
      className={
        glow
          ? "cta-glow-pill focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
          : className
      }
      onClick={() => {
        trackEvent({
          name: "affiliate_click",
          properties: {
            partner: id,
            category: entry.category,
            network: entry.network,
            placement,
            page: pathname || "/",
          },
        })
      }}
    >
      {glow ? (
        <>
          <span aria-hidden="true" className="cta-glow-pill-halo" />
          <span aria-hidden="true" className="cta-glow-pill-arc" />
          <span className="cta-glow-pill-inner px-5 py-3 font-mono text-sm font-medium">
            {children ?? entry.name}
            <span aria-hidden="true" className="ml-2">
              ↗
            </span>
          </span>
        </>
      ) : (
        (children ?? entry.name)
      )}
    </a>
  )

  // Buttons sit on their own centered row; plain links stay inline in the text.
  return glow ? (
    <span className="not-prose flex justify-center py-2">{link}</span>
  ) : (
    link
  )
}
