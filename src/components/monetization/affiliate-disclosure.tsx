import Link from "next/link"

import { getAffiliateDisclosure } from "@/features/doc/lib/affiliate-disclosure"

export function AffiliateDisclosure({ content }: { content: string }) {
  const disclosure = getAffiliateDisclosure(content)
  if (!disclosure) return null

  return (
    <p className="not-prose mb-6 text-xs leading-relaxed text-muted-foreground">
      {disclosure}{" "}
      <Link
        href="/affiliate-disclosure"
        className="underline underline-offset-4 hover:text-foreground"
      >
        How affiliate links work here
      </Link>
      .
    </p>
  )
}
