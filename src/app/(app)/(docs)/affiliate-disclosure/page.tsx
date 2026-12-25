import Link from "next/link"

import { TextPage, textPageMetadata } from "@/components/text-page"
import { AMAZON_DISCLOSURE } from "@/features/doc/lib/affiliate-disclosure"

const page = {
  title: "Affiliate Disclosure",
  description:
    "How affiliate links on itzkashan.dev work, which programs I use, and how they affect the articles and calculators.",
  path: "/affiliate-disclosure",
}

export const metadata = textPageMetadata(page)

export default function AffiliateDisclosurePage() {
  return (
    <TextPage title={page.title} path={page.path}>
      <p>
        Some articles and calculators on this site have affiliate links. If you
        click one and buy something, the company may pay me a commission. You pay
        the same price either way.
      </p>

      <h2>Programs I use</h2>
      <ul>
        <li>Amazon Associates</li>
        <li>Async, MailCheap, and Semrush</li>
        <li>Apify</li>
        <li>Oxylabs, IPRoyal, and SmartProxy (smartproxy.ai)</li>
        <li>Educative and Udemy</li>
        <li>Railway (referral credits)</li>
      </ul>
      <p>{AMAZON_DISCLOSURE}</p>

      <h2>How to spot an affiliate link</h2>
      <p>
        A page with affiliate links says so near the top. Pages that link to
        Amazon also show the Amazon statement. In the page code, these links are
        marked as sponsored so search engines can tell them apart.
      </p>

      <h2>How this affects what I write</h2>
      <p>
        Articles also cover products that pay me nothing, and I say when one of
        them is cheaper or a better fit. If I haven’t used a product myself, I
        don’t claim that I have. Prices change, so check the seller’s page before
        you buy.
      </p>

      <p>
        Questions? See <Link href="/about#corrections">how to reach me</Link>, or
        read the <Link href="/privacy">privacy page</Link>.
      </p>
    </TextPage>
  )
}
