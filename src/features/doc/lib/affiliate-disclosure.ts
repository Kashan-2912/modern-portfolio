import { type AffiliateEntry, AFFILIATES } from "@/config/affiliates"

export const AMAZON_DISCLOSURE =
  "As an Amazon Associate I earn from qualifying purchases."

export const AFFILIATE_DISCLOSURE =
  "This page has affiliate links. If you buy through one, I may earn a commission at no extra cost to you."

/** Components that render a partner link without an `id` in the MDX source. */
const COMPONENT_PARTNERS: Record<string, keyof typeof AFFILIATES> = {
  FreeTierCalculator: "railway",
}

/**
 * Returns the disclosure a document needs, or null when it has no partner
 * links. The Amazon sentence is added only when an Amazon link is present.
 */
export function getAffiliateDisclosure(content: string): string | null {
  const partners = Object.entries(AFFILIATES as Record<string, AffiliateEntry>)
    .filter(
      ([id, entry]) =>
        entry.isAffiliate &&
        entry.url &&
        (new RegExp(`\\sid=["']${id}["']`).test(content) ||
          content.includes(entry.url) ||
          Object.entries(COMPONENT_PARTNERS).some(
            ([component, partner]) =>
              partner === id && content.includes(`<${component}`)
          ))
    )
    .map(([, entry]) => entry)

  if (partners.length === 0) return null

  return partners.some((entry) => entry.network === "amazon")
    ? `${AFFILIATE_DISCLOSURE} ${AMAZON_DISCLOSURE}`
    : AFFILIATE_DISCLOSURE
}
