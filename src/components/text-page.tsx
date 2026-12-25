import type { Metadata } from "next"

import { JsonLd } from "@/components/json-ld"
import { Prose } from "@/components/ui/typography"
import { getBreadcrumbJsonLd } from "@/lib/schema"
import { pageAlternates, socialMetadata } from "@/lib/social-metadata"

export function textPageMetadata(page: {
  title: string
  description: string
  path: string
}): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: pageAlternates(page.path),
    ...socialMetadata(page),
  }
}

/** Shared layout for About, Privacy, and Affiliate Disclosure. */
export function TextPage({
  title,
  path,
  children,
}: {
  title: string
  path: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh">
      <JsonLd data={getBreadcrumbJsonLd([{ name: title, path }])} />
      <Prose className="px-4 pb-8">
        <h1 className="screen-line-after text-3xl font-semibold tracking-tight">
          {title}
        </h1>
        {children}
      </Prose>
    </div>
  )
}
