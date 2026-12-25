import type { Metadata } from "next"
import type { ProfilePage as PageSchema, WithContext } from "schema-dts"

import { NewsletterCallout } from "@/components/monetization/newsletter-callout"
import { SITE_INFO } from "@/config/site"
import { getAllDocs } from "@/features/doc/data/documents"
import { About } from "@/features/portfolio/components/about"
import { Blog } from "@/features/portfolio/components/blog"
import { Bookmarks } from "@/features/portfolio/components/bookmarks"
import { Certifications } from "@/features/portfolio/components/certifications"
import { Education } from "@/features/portfolio/components/education"
import { Experiences } from "@/features/portfolio/components/experiences"
import { GitHubContributions } from "@/features/portfolio/components/github-contributions"
import { Overview } from "@/features/portfolio/components/overview"
import { Panel, PanelContent } from "@/features/portfolio/components/panel"
import { ProfileCover } from "@/features/portfolio/components/profile-cover"
import { ProfileHeader } from "@/features/portfolio/components/profile-header"
import { Projects } from "@/features/portfolio/components/projects"
import { SocialLinks } from "@/features/portfolio/components/social-links-v2"
import { TechStack } from "@/features/portfolio/components/tech-stack"
import { TestimonialsMarquee } from "@/features/portfolio/components/testimonials-marquee"
import { USER } from "@/features/portfolio/data/user"
import { PERSON_ID } from "@/lib/schema"
import { pageAlternates, socialMetadata } from "@/lib/social-metadata"
import { cn } from "@/lib/utils"
import { toAbsoluteUrl } from "@/utils/url"

const TITLE = "Hire Best Product & AI Agents Developer in Pakistan | Kashan"

export const metadata: Metadata = {
  title: { absolute: TITLE },
  alternates: pageAlternates("/"),
  ...socialMetadata({
    title: TITLE,
    description: SITE_INFO.description,
    path: "/",
  }),
}

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getPageJsonLd()).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto md:max-w-3xl *:[[id]]:scroll-mt-22">
        <ProfileCover />
        <ProfileHeader />
        <Separator />

        <Overview />
        <SocialLinks />
        <Separator />

        <About />
        <div className="flex h-2 w-full border-x border-edge" />

        <TestimonialsMarquee />
        <div className="flex h-2 w-full border-x border-edge" />

        <Projects />
        <Separator />

        <GitHubContributions />
        <Separator />

        <TechStack />
        <Separator />

        <Experiences />
        <Separator />

        <Education />
        <Separator />

        <Blog />
        <Separator />

        <Certifications />
        <Separator />

        <Bookmarks />
        <Separator />

        <Panel id="newsletter">
          <PanelContent className="py-6">
            <NewsletterCallout
              showTopDivider={false}
              context="I write practical breakdowns on AI systems, technical SEO, and Answer Engine Optimization (AEO) in The Art of Visibility."
              serviceNote="Need a full-stack Next.js engineer, AI workflow architect, or technical SEO/AEO audit?"
              serviceSlug="homepage-consult"
            />
          </PanelContent>
        </Panel>
        <Separator />
      </div>
    </>
  )
}

/** Newest post date. The build date would change even when nothing else did. */
function getLastUpdated() {
  return Math.max(
    ...getAllDocs().map((doc) => new Date(doc.metadata.updatedAt).getTime())
  )
}

function getPageJsonLd(): WithContext<PageSchema> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateCreated: new Date(USER.dateCreated).toISOString(),
    dateModified: new Date(getLastUpdated()).toISOString(),
    mainEntity: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: USER.displayName,
      identifier: USER.username,
      url: SITE_INFO.url,
      jobTitle: USER.jobTitle,
      description: USER.bio,
      image: toAbsoluteUrl(USER.avatar, SITE_INFO.url),
      address: {
        "@type": "PostalAddress",
        addressLocality: "Islamabad",
        addressCountry: "PK",
      },
      worksFor: {
        "@type": "Organization",
        name: "Grothiv",
        url: "https://grothiv.com/",
      },
      sameAs: [
        "https://github.com/Kashan-2912",
        "https://www.linkedin.com/in/itzkashan/",
        "https://x.com/itzka_shan",
        "https://www.instagram.com/itzka_shan/",
        "https://itzkashan.substack.com/",
        "https://leetcode.com/u/Kashan2912/",
        "https://www.upwork.com/freelancers/~01ec288c31651818ea",
      ],
      knowsAbout: [
        "0-1 MVP Development",
        "SaaS Product Development",
        "Full-Stack Software Engineering",
        "Product Scaling",
        "Next.js",
        "React",
        "TypeScript",
        "Node.js",
        "Python",
        "NestJS",
        "MLOps",
        "Docker",
        "Kubernetes",
        "GitHub Actions",
        "DigitalOcean",
        "Cloudflare R2",
        "PostgreSQL",
        "Neon DB",
        "Supabase",
        "Prisma",
        "Drizzle",
        "Redis",
        "Temporal",
        "RabbitMQ",
        "Kafka",
        "BullMQ",
        "AWS",
        "Microsoft Azure",
        "GCP",
        "Cloud Security & Compliance",
        "AI Agents",
        "Autonomous AI Agents",
        "AI Automation",
        "n8n Automation",
        "RAG Pipelines",
        "Technical SEO",
        "Answer Engine Optimization",
      ],
    },
  }
}

function Separator({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex h-8 w-full border-x border-edge",
        "before:absolute before:-left-[100vw] before:-z-1 before:h-8 before:w-[200vw]",
        "before:bg-[repeating-linear-gradient(315deg,var(--pattern-foreground)_0,var(--pattern-foreground)_1px,transparent_0,transparent_50%)] before:bg-size-[10px_10px] before:[--pattern-foreground:var(--color-edge)]/56",
        className
      )}
    />
  )
}
