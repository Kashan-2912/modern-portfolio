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
  className,
}: AffiliateLinkProps) {
  const pathname = usePathname()
  const entry = AFFILIATES[id] as AffiliateEntry

  if (!entry.url) {
    return (
      <span className={className}>{children ?? fallbackText ?? entry.name}</span>
    )
  }

  return (
    <a
      href={entry.url}
      target="_blank"
      rel={
        entry.isAffiliate
          ? "sponsored noopener noreferrer"
          : "noopener noreferrer"
      }
      className={className}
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
      {children ?? entry.name}
    </a>
  )
}
