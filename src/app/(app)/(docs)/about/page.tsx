import Link from "next/link"
import type { AboutPage as AboutPageSchema, WithContext } from "schema-dts"

import { JsonLd } from "@/components/json-ld"
import { TextPage, textPageMetadata } from "@/components/text-page"
import { SITE_INFO } from "@/config/site"
import { USER } from "@/features/portfolio/data/user"
import { PERSON_ID } from "@/lib/schema"

const page = {
  title: "About M. Kashan Ashraf",
  description:
    "M. Kashan Ashraf is a full-stack and AI agents developer in Islamabad, Pakistan, and co-founder and CTO of Grothiv. Read how articles here are written.",
  path: "/about",
}

export const metadata = {
  ...textPageMetadata(page),
  title: { absolute: "About M. Kashan Ashraf: Full-Stack and AI Developer" },
}

const aboutJsonLd: WithContext<AboutPageSchema> = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: page.title,
  description: page.description,
  url: `${SITE_INFO.url}${page.path}`,
  mainEntity: {
    "@type": "Person",
    "@id": PERSON_ID,
    name: USER.displayName,
    jobTitle: USER.jobTitle,
    url: SITE_INFO.url,
    sameAs: [
      "https://github.com/Kashan-2912",
      "https://www.linkedin.com/in/itzkashan/",
      "https://x.com/itzka_shan",
    ],
  },
}

export default function AboutPage() {
  return (
    <TextPage title={page.title} path={page.path}>
      <JsonLd data={aboutJsonLd} />

      <p>
        I’m a full-stack developer in Islamabad, Pakistan. I build SaaS products
        and AI agents, and I’m co-founder and CTO of{" "}
        <Link href="/projects/grothiv">Grothiv</Link>, a platform where founders
        find people to build with. I also take freelance work on Upwork.
      </p>

      <h2>What I’ve built</h2>
      <ul>
        <li>
          <Link href="/projects/cadenzo">Cadenzo</Link>, a social media scheduler
        </li>
        <li>
          <Link href="/projects/aicredits">AI Credits</Link>, a directory of free
          AI credits and student discounts
        </li>
        <li>
          <Link href="/projects/fragbyte">FragByte.fun</Link>, a 3D shooter that
          runs in the browser
        </li>
      </ul>
      <p>
        See <Link href="/projects">all projects</Link>,{" "}
        <Link href="/testimonials">client reviews</Link>, or my{" "}
        <Link href="/#experience">work experience</Link>.
      </p>

      <h2>How I write articles</h2>
      <ul>
        <li>
          Prices and limits should come from the company’s own page. Comparisons
          say when they were checked.
        </li>
        <li>
          If a number comes from a founder or a vendor and I can’t confirm it, I
          say so.
        </li>
        <li>I don’t claim to have tested a product I haven’t used.</li>
        <li>
          Some pages have affiliate links. The{" "}
          <Link href="/affiliate-disclosure">affiliate disclosure</Link> explains
          how they work.
        </li>
      </ul>

      <h2 id="corrections">Contact and corrections</h2>
      <p>
        If something here is wrong or out of date, message me on{" "}
        <a
          href="https://www.linkedin.com/in/itzkashan/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>{" "}
        or{" "}
        <a
          href="https://x.com/itzka_shan"
          target="_blank"
          rel="noopener noreferrer"
        >
          X
        </a>
        . Include the page link and I’ll fix it.
      </p>
    </TextPage>
  )
}
