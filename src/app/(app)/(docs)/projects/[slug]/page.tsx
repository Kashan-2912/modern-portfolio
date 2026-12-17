import { getTableOfContents } from "fumadocs-core/content/toc"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  GithubIcon,
} from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { BreadcrumbList, SoftwareApplication, WithContext } from "schema-dts"

import { FramedImage } from "@/components/embed"
import { InlineTOC } from "@/components/inline-toc"
import { MDX } from "@/components/mdx"
import { ShareMenu } from "@/components/share-menu"
import { Button } from "@/components/ui/button"
import { Prose } from "@/components/ui/typography"
import { SITE_INFO, X_USERNAME } from "@/config/site"
import {
  extractFaqsFromMdx,
  getFaqJsonLd,
  getReadingTimeMinutes,
  getWordCount,
} from "@/features/doc/lib/seo-utils"
import { PROJECTS } from "@/features/portfolio/data/projects"
import { USER } from "@/features/portfolio/data/user"
import type { ProjectDoc } from "@/features/project/data/project-documents"
import {
  getAllProjectDocs,
  getProjectDocBySlug,
} from "@/features/project/data/project-documents"
import { cn } from "@/lib/utils"
import { toAbsoluteUrl } from "@/utils/url"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  const docs = getAllProjectDocs()
  return docs.map((doc) => ({ slug: doc.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const slug = (await params).slug
  const doc = getProjectDocBySlug(slug)
  const projectInfo = PROJECTS.find((p) => p.slug === slug)

  if (!doc) {
    return notFound()
  }

  const { title, description, imageAlt, keywords, createdAt } = doc.metadata
  const projectUrl = `/projects/${doc.slug}`
  const image = doc.metadata.image || projectInfo?.cover
  const ogImage =
    image ||
    `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`

  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: {
      canonical: projectUrl,
    },
    openGraph: {
      title,
      description,
      url: projectUrl,
      type: "article",
      publishedTime: new Date(createdAt).toISOString(),
      modifiedTime: doc.metadata.updatedAt
        ? new Date(doc.metadata.updatedAt).toISOString()
        : new Date(createdAt).toISOString(),
      images: {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: imageAlt || title,
      },
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: X_USERNAME,
      creator: X_USERNAME,
      images: [ogImage],
    },
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{
    slug: string
  }>
}) {
  const slug = (await params).slug
  const doc = getProjectDocBySlug(slug)
  const projectInfo = PROJECTS.find((p) => p.slug === slug)

  if (!doc) {
    notFound()
  }

  const toc = getTableOfContents(doc.content)
  const coverImage = doc.metadata.image || projectInfo?.cover
  const faqs = extractFaqsFromMdx(doc.content)
  const readingTime = getReadingTimeMinutes(getWordCount(doc.content))
  const relatedProjects = getRelatedProjectDocs(getAllProjectDocs(), slug)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getProjectJsonLd(doc, projectInfo)).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getProjectBreadcrumbJsonLd(doc)).replace(/</g, "\\u003c"),
        }}
      />
      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(getFaqJsonLd(faqs)).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <div className="flex items-center justify-between p-2 pl-4">
        <Button
          className="h-7 gap-2 border-none px-0 font-mono text-muted-foreground hover:text-foreground"
          variant="link"
          size="sm"
          asChild
        >
          <Link href="/#projects">
            <ArrowLeftIcon />
            Projects
          </Link>
        </Button>

        <ShareMenu title={doc.metadata.title} url={`/projects/${doc.slug}`} />
      </div>

      <div className="screen-line-before screen-line-after">
        <div
          className={cn(
            "h-8",
            "before:absolute before:-left-[100vw] before:-z-1 before:h-full before:w-[200vw]",
            "before:bg-[repeating-linear-gradient(315deg,var(--pattern-foreground)_0,var(--pattern-foreground)_1px,transparent_0,transparent_50%)] before:bg-size-[10px_10px] before:[--pattern-foreground:var(--color-edge)]/56"
          )}
        />
      </div>

      <Prose className="px-4 pb-8">
        <h1 className="screen-line-after text-3xl font-semibold tracking-tight">
          {doc.metadata.title}
        </h1>

        <p className="text-muted-foreground">{doc.metadata.description}</p>

        <div className="not-prose mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-edge bg-muted/20 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
            {projectInfo?.badge && (
              <span className="inline-flex items-center rounded-full border border-orange-500/30 bg-orange-500/10 px-2.5 py-0.5 text-[11px] font-medium text-orange-600 dark:text-orange-400">
                {projectInfo.badge}
              </span>
            )}
            {projectInfo?.period && (
              <span className="inline-flex items-center rounded-md border border-edge bg-background/60 px-2 py-0.5 text-[11px] text-foreground/80">
                {projectInfo.period.end &&
                projectInfo.period.end !== projectInfo.period.start
                  ? `${projectInfo.period.start} - ${projectInfo.period.end}`
                  : projectInfo.period.start}
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">
              {readingTime} min read
            </span>
          </div>

          {(projectInfo?.link || projectInfo?.github) && (
            <div className="flex flex-wrap items-center gap-2">
              {projectInfo.github && projectInfo.github !== projectInfo.link && (
                <a
                  href={projectInfo.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-edge bg-background px-3.5 font-mono text-xs font-medium text-foreground transition-colors hover:bg-accent-muted"
                >
                  <GithubIcon className="size-3.5" />
                  GitHub
                  <ArrowUpRightIcon className="size-3.5 text-muted-foreground" />
                </a>
              )}
              {projectInfo.link && (
                <a
                  href={projectInfo.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-glow-pill"
                >
                  <span aria-hidden className="cta-glow-pill-halo" />
                  <span aria-hidden className="cta-glow-pill-arc" />
                  <span className="cta-glow-pill-inner px-4 py-1.5 font-mono text-xs font-semibold whitespace-nowrap">
                    {projectInfo.link.includes("github.com")
                      ? "View Workflow"
                      : "Live Site"}
                    <ArrowUpRightIcon className="size-3.5" />
                  </span>
                </a>
              )}
            </div>
          )}
        </div>

        {coverImage && (
          <FramedImage
            src={coverImage}
            alt={doc.metadata.imageAlt || doc.metadata.title}
            caption={doc.metadata.imageCaption}
            width={1200}
            height={630}
            loading="eager"
            decoding="async"
            className="w-full"
          />
        )}

        <InlineTOC items={toc} />

        <div>
          <MDX code={doc.content} />
        </div>
      </Prose>

      {relatedProjects.length > 0 && (
        <section
          aria-labelledby="more-projects-heading"
          className="screen-line-before px-4 py-8"
        >
          <h2
            id="more-projects-heading"
            className="mb-3 font-mono text-xs font-medium tracking-wider uppercase text-muted-foreground"
          >
            More Startups & Projects
          </h2>
          <ul className="divide-y divide-edge rounded-xl border border-edge">
            {relatedProjects.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/projects/${item.slug}`}
                  className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-accent-muted"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.metadata.title}
                    </p>
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      {item.metadata.description}
                    </p>
                  </div>
                  <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="screen-line-before h-4 w-full" />
    </>
  )
}

function getRelatedProjectDocs(
  allDocs: ProjectDoc[],
  currentSlug: string
): ProjectDoc[] {
  const docMap = new Map(allDocs.map((doc) => [doc.slug, doc]))
  const othersWithInfo = PROJECTS.filter(
    (p) => p.slug && p.slug !== currentSlug && docMap.has(p.slug)
  )
  const prioritized = [
    ...othersWithInfo.filter((p) => Boolean(p.badge)),
    ...othersWithInfo.filter((p) => !p.badge),
  ]

  const picked: ProjectDoc[] = []
  for (const project of prioritized) {
    if (!project.slug) continue
    const doc = docMap.get(project.slug)
    if (doc && !picked.includes(doc)) {
      picked.push(doc)
    }
    if (picked.length >= 3) return picked
  }

  for (const doc of allDocs) {
    if (doc.slug !== currentSlug && !picked.includes(doc)) {
      picked.push(doc)
    }
    if (picked.length >= 3) break
  }

  return picked
}

function getProjectJsonLd(
  doc: ProjectDoc,
  projectInfo?: { cover?: string; link?: string }
): WithContext<SoftwareApplication> {
  const projectPageUrl = `${SITE_INFO.url}/projects/${doc.slug}`
  const imageUrl =
    doc.metadata.image ||
    projectInfo?.cover ||
    `/og/simple?title=${encodeURIComponent(doc.metadata.title)}&description=${encodeURIComponent(doc.metadata.description)}`

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: doc.metadata.title,
    description: doc.metadata.description,
    image: toAbsoluteUrl(imageUrl, SITE_INFO.url),
    url: projectPageUrl,
    ...(projectInfo?.link && { sameAs: projectInfo.link }),
    ...(doc.metadata.keywords?.length && {
      keywords: doc.metadata.keywords.join(", "),
    }),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": projectPageUrl,
    },
    datePublished: new Date(doc.metadata.createdAt).toISOString(),
    ...(doc.metadata.updatedAt && {
      dateModified: new Date(doc.metadata.updatedAt).toISOString(),
    }),
    offers: {
      "@type": "Offer",
      price: doc.metadata.price ?? "0",
      priceCurrency: "USD",
    },
    author: {
      "@type": "Person",
      name: USER.displayName,
      identifier: USER.username,
      url: SITE_INFO.url,
      image: toAbsoluteUrl(USER.avatar, SITE_INFO.url),
    },
    publisher: {
      "@type": "Person",
      name: SITE_INFO.name,
      url: SITE_INFO.url,
    },
    applicationCategory: doc.metadata.applicationCategory || "WebApplication",
    operatingSystem: "Web",
  }
}

function getProjectBreadcrumbJsonLd(doc: {
  metadata: { title: string }
  slug: string
}): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_INFO.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Projects",
        item: `${SITE_INFO.url}/#projects`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: doc.metadata.title,
        item: `${SITE_INFO.url}/projects/${doc.slug}`,
      },
    ],
  }
}
