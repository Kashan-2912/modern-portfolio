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
            className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-medium text-foreground underline decoration-edge underline-offset-4 transition-colors hover:decoration-foreground"
          >
            {ctaLabel ?? "Reference"}
            <ArrowUpRightIcon className="size-3.5 text-muted-foreground" />
          </a>
        ) : (
          <Link
            href={resolvedHref}
            className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-medium text-foreground underline decoration-edge underline-offset-4 transition-colors hover:decoration-foreground"
          >
            {ctaLabel ?? "Read breakdown"}
            <ArrowUpRightIcon className="size-3.5 text-muted-foreground" />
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
}: EditorialResourceBoxProps) {
  return (
    <aside className="not-prose my-6 rounded-xl border border-edge bg-muted/20 p-4 sm:p-5">
      <div className="mb-3 space-y-1">
        <p className="font-mono text-xs font-medium tracking-wider uppercase text-muted-foreground">
          {title}
        </p>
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
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground/80">
          Disclosure: Some reference links above are affiliate or referral links.
          They cost you nothing extra and help fund independent testing.
        </p>
      )}
    </aside>
  )
}
