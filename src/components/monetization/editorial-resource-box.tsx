"use client"

import { ArrowUpRightIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  type AffiliateEntry,
  type AffiliateKey,
  AFFILIATES,
} from "@/config/affiliates"
import { trackEvent } from "@/lib/events"

export interface EditorialResourceItemProps {
  id?: AffiliateKey
  title: string
  note: string
  tag?: string
  href?: string
  ctaLabel?: string
  placement?: string
}

export function EditorialResourceItem({
  id,
  title,
  note,
  tag,
  href,
  ctaLabel,
  placement = "resource_box",
}: EditorialResourceItemProps) {
  const pathname = usePathname()
  const affiliate: AffiliateEntry | null = id ? AFFILIATES[id] : null
  const resolvedHref = href ?? affiliate?.url ?? null
  const isExternal = resolvedHref
    ? resolvedHref.startsWith("http://") ||
      resolvedHref.startsWith("https://")
    : false
  const isAffiliateLink = Boolean(
    id && affiliate?.url && affiliate.isAffiliate
  )

  const handleTrack = () => {
    if (!id || !affiliate) return
    trackEvent({
      name: "affiliate_click",
      properties: {
        partner: id,
        category: affiliate.category,
        network: affiliate.network,
        placement,
        page: pathname || "/",
      },
    })
  }

  return (
    <li className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-foreground">{title}</span>
          {tag && (
            <span className="rounded-md border border-edge bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
              {tag}
            </span>
          )}
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{note}</p>
      </div>

      {resolvedHref &&
        (isExternal ? (
          <a
            href={resolvedHref}
            target="_blank"
            rel={
              isAffiliateLink
                ? "sponsored noopener noreferrer"
                : "noopener noreferrer"
            }
            onClick={handleTrack}
            className="cta-glow-pill"
          >
            <span aria-hidden className="cta-glow-pill-halo" />
            <span aria-hidden className="cta-glow-pill-arc" />
            <span className="cta-glow-pill-inner px-4 py-1.5 font-mono text-xs font-medium whitespace-nowrap">
              {ctaLabel ?? "Reference"}
              <ArrowUpRightIcon className="size-3.5" />
            </span>
          </a>
        ) : (
          <Link href={resolvedHref} className="cta-glow-pill">
            <span aria-hidden className="cta-glow-pill-halo" />
            <span aria-hidden className="cta-glow-pill-arc" />
            <span className="cta-glow-pill-inner px-4 py-1.5 font-mono text-xs font-medium whitespace-nowrap">
              {ctaLabel ?? "Read breakdown"}
              <ArrowUpRightIcon className="size-3.5" />
            </span>
          </Link>
        ))}
    </li>
  )
}

export interface EditorialResourceBoxProps {
  title: string
  subtitle?: string
  items?: EditorialResourceItemProps[]
  children?: React.ReactNode
  showDisclosure?: boolean
  placement?: string
  variant?: "default" | "tldr"
}

/**
 * Understated, monochrome technical reference card for hardware, books, or tools
 * discussed in an article. Accepts `<EditorialResourceItem />` children (string props,
 * compatible with next-mdx-remote v6 `blockJS: true`) or an optional `items` array.
 */
export function EditorialResourceBox({
  title,
  subtitle,
  items = [],
  children,
  showDisclosure = true,
  placement = "resource_box",
  variant = "default",
}: EditorialResourceBoxProps) {
  const displayTitle =
    variant === "tldr" ? title.replace(/^tl;dr[:\s-]+/i, "").trim() : title

  return (
    <aside
      className={
        variant === "tldr"
          ? "group/resource-box not-prose my-6 rounded-xl border border-edge bg-muted/30 p-4 sm:p-5"
          : "group/resource-box not-prose my-6 rounded-xl border border-edge bg-muted/20 p-4 sm:p-5"
      }
    >
      <div className="mb-3 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          {variant === "tldr" && (
            <span className="inline-flex items-center rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase text-amber-600 dark:text-amber-400">
              TL;DR
            </span>
          )}
          <p className="font-mono text-xs font-medium tracking-wider uppercase text-muted-foreground">
            {displayTitle}
          </p>
        </div>
        {subtitle && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>

      <ul className="divide-y divide-edge border-y border-edge">
        {children}
        {items.map((item) => (
          <EditorialResourceItem
            key={`${item.title}-${item.id ?? item.href ?? "plain"}`}
            placement={placement}
            {...item}
          />
        ))}
      </ul>

      {showDisclosure && (
        <p className="mt-3 hidden text-[11px] leading-relaxed text-muted-foreground/80 group-has-[a[rel~=sponsored]]/resource-box:block">
          Some links above are affiliate links. I may earn a commission if you
          buy, at no extra cost to you.
        </p>
      )}
    </aside>
  )
}
