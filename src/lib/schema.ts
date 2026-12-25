import type { BreadcrumbList, Person, WithContext } from "schema-dts"

import { SITE_INFO } from "@/config/site"
import { USER } from "@/features/portfolio/data/user"
import { toAbsoluteUrl } from "@/utils/url"

/** One stable ID, so search engines connect every page to the same author. */
export const PERSON_ID = `${SITE_INFO.url}/#person`
export const WEBSITE_ID = `${SITE_INFO.url}/#website`

export function getAuthorJsonLd(): Exclude<Person, string> {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: USER.displayName,
    identifier: USER.username,
    url: `${SITE_INFO.url}/about`,
    image: toAbsoluteUrl(USER.avatar, SITE_INFO.url),
  }
}

export function getBreadcrumbJsonLd(
  items: { name: string; path: string }[]
): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "" }, ...items].map(
      (item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: `${SITE_INFO.url}${item.path}`,
      })
    ),
  }
}
