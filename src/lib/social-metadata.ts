import type { Metadata } from "next"

import { SITE_INFO, X_USERNAME } from "@/config/site"

/**
 * Complete Open Graph and Twitter fields for a page. Next.js replaces nested
 * metadata instead of merging it, so every page has to set the full object.
 */
export function socialMetadata({
  title,
  description,
  path,
  image = SITE_INFO.ogImage,
  imageAlt = title,
}: {
  title: string
  description: string
  path: string
  image?: string
  imageAlt?: string
}): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      siteName: SITE_INFO.name,
      title,
      description,
      url: path,
      type: "website",
      locale: "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: X_USERNAME,
      creator: X_USERNAME,
      images: [image],
    },
  }
}

/** Setting `alternates` on a page drops the feed link from the root layout. */
export function pageAlternates(
  canonical: string,
  types?: Record<string, string>
): Metadata["alternates"] {
  return {
    canonical,
    types: { "application/rss+xml": "/rss", ...types },
  }
}
