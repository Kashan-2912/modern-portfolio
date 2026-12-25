import Link from "next/link"

import { TextPage, textPageMetadata } from "@/components/text-page"

const page = {
  title: "Privacy",
  description:
    "What itzkashan.dev collects when you visit, which analytics tools it uses, and how to change your cookie choice.",
  path: "/privacy",
}

export const metadata = textPageMetadata(page)

export default function PrivacyPage() {
  return (
    <TextPage title={page.title} path={page.path}>
      <p>Last updated December 25, 2026.</p>
      <p>
        This site has no accounts and no contact forms. It uses analytics to see
        which pages people read and which links they click.
      </p>

      <h2>Analytics</h2>
      <ul>
        <li>
          <strong>Google Analytics 4 and PostHog</strong> use cookies only if you
          accept them in the banner. If you decline, they may still receive
          limited data without cookies, such as a page view.
        </li>
        <li>
          <strong>Vercel Analytics and Simple Analytics</strong> count visits
          without cookies.
        </li>
      </ul>
      <p>
        These tools can record the page you viewed, the site you came from, your
        device and browser type, your approximate location, words you type into
        the site search, and clicks on affiliate, newsletter, and booking links. For calculators, they record
        that you used one, not the numbers you typed.
      </p>

      <h2>Data stored in your browser</h2>
      <p>
        The site saves your cookie choice and your light or dark theme. To choose
        again, clear this site’s data in your browser settings, and the banner
        will come back on your next visit.
      </p>

      <h2>Other companies</h2>
      <p>
        Vercel hosts the site and keeps server logs. Links to partner stores,
        Substack, Calendly, GitHub, and other sites take you to services with
        their own privacy policies. A store can set a cookie when you follow an
        affiliate link, so it knows the visit came from here. The{" "}
        <Link href="/affiliate-disclosure">affiliate disclosure</Link> lists the
        programs I use.
      </p>

      <h2>Questions or requests</h2>
      <p>
        To ask what data exists about you or to have it deleted, contact me using
        the details on the <Link href="/">home page</Link>.
      </p>
    </TextPage>
  )
}
