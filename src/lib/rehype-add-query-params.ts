import { visit } from "unist-util-visit"

import type { UnistNode, UnistTree } from "@/types/unist"
import { addQueryParams } from "@/utils/url"

const EXCLUDED_HOSTS = [
  "link.amazon",
  "amzn.to",
  "amazon.com",
  "iproyal.com",
  "smartproxy.ai",
  "railway.com",
  "calendly.com",
  "substack.com",
  "apify.com",
  "impact.com",
  "partnerstack.com",
  "trk.udemy.com",
  "udemy.com",
  "educative.io",
  "semrush.sjv.io",
  "sjv.io",
  "oxylabs.go2cloud.org",
  "go2cloud.org",
  "oxylabs.io",
  "async.com",
]

const AFFILIATE_QUERY_KEYS = [
  "r",
  "ref",
  "referralCode",
  "invitation_code",
  "tag",
  "aff",
  "via",
  "fpr",
]

function shouldSkipUtm(href: string): boolean {
  try {
    const parsed = new URL(href)
    const hostname = parsed.hostname.toLowerCase()

    if (
      EXCLUDED_HOSTS.some(
        (host) => hostname === host || hostname.endsWith(`.${host}`)
      )
    ) {
      return true
    }

    return AFFILIATE_QUERY_KEYS.some((key) => parsed.searchParams.has(key))
  } catch {
    return false
  }
}

export function rehypeAddQueryParams(params: Record<string, string>) {
  return (tree: UnistTree) => {
    visit(tree, (node: UnistNode) => {
      if (
        node.type !== "element" ||
        node?.tagName !== "a" ||
        !node?.properties?.href
      ) {
        return
      }

      const href = node.properties?.href as string | undefined

      if (
        !href ||
        href.startsWith("/") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("#") ||
        shouldSkipUtm(href)
      ) {
        return
      }

      node.properties.href = addQueryParams(href, params)
    })
  }
}
