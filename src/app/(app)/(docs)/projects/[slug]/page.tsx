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
import type { CreativeWork, SoftwareApplication, WithContext } from "schema-dts"

import { FramedImage } from "@/components/embed"
import { InlineTOC } from "@/components/inline-toc"
import { JsonLd } from "@/components/json-ld"
import { MDX } from "@/components/mdx"
import { AffiliateDisclosure } from "@/components/monetization/affiliate-disclosure"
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
import type { ProjectDoc } from "@/features/project/data/project-documents"
import {
  getAllProjectDocs,
  getProjectDocBySlug,
} from "@/features/project/data/project-documents"
import { getPublicImageSize, getSocialImage } from "@/lib/public-image"
import { getAuthorJsonLd, getBreadcrumbJsonLd } from "@/lib/schema"
import { pageAlternates } from "@/lib/social-metadata"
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
  const cover = doc.metadata.image || projectInfo?.cover
  const image = cover && getSocialImage(cover)
  const ogImage =
    image ||
    `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`

  return {
    title: { absolute: title },
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: pageAlternates(projectUrl),
    openGraph: {
      siteName: SITE_INFO.name,
      locale: "en_US",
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
        ...(image ? getPublicImageSize(image) : { width: 1200, height: 630 }),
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
      <JsonLd data={getProjectJsonLd(doc, projectInfo)} />
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Projects", path: "/projects" },
          { name: doc.metadata.title, path: `/projects/${doc.slug}` },
        ])}
      />
      {faqs.length > 0 && <JsonLd data={getFaqJsonLd(faqs)} />}

      <div className="flex items-center justify-between p-2 pl-4">
        <Button
          className="h-7 gap-2 border-none px-0 font-mono text-muted-foreground hover:text-foreground"
          variant="link"
          size="sm"
          asChild
        >
          <Link href="/projects">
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

        <AffiliateDisclosure content={doc.content} />

        {coverImage && (
          <FramedImage
            src={coverImage}
            alt={doc.metadata.imageAlt || doc.metadata.title}
            caption={doc.metadata.imageCaption}
            {...getPublicImageSize(coverImage)}
            loading="eager"
            fetchPriority="high"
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
            More Projects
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

/** The next three projects in the list, wrapping round, so each gets links. */
function getRelatedProjectDocs(
  allDocs: ProjectDoc[],
  currentSlug: string
): ProjectDoc[] {
  const order = PROJECTS.flatMap((project) => {
    const doc = allDocs.find((item) => item.slug === project.slug)
    return doc ? [doc] : []
  })
  const start = order.findIndex((doc) => doc.slug === currentSlug)

  return [...order.slice(start + 1), ...order.slice(0, Math.max(start, 0))].slice(
    0,
    3
  )
}

function getProjectJsonLd(
  doc: ProjectDoc,
  projectInfo?: { cover?: string; link?: string }
): WithContext<SoftwareApplication | CreativeWork> {
  const { metadata } = doc
  const projectPageUrl = `${SITE_INFO.url}/projects/${doc.slug}`
  const imageUrl =
    metadata.image ||
    projectInfo?.cover ||
    `/og/simple?title=${encodeURIComponent(metadata.title)}&description=${encodeURIComponent(metadata.description)}`

  const shared = {
    name: metadata.title,
    description: metadata.description,
    image: toAbsoluteUrl(imageUrl, SITE_INFO.url),
    url: projectPageUrl,
    ...(projectInfo?.link && { sameAs: projectInfo.link }),
    ...(metadata.keywords?.length && {
      keywords: metadata.keywords.join(", "),
    }),
    mainEntityOfPage: { "@type": "WebPage" as const, "@id": projectPageUrl },
    datePublished: new Date(metadata.createdAt).toISOString(),
    dateModified: new Date(
      metadata.updatedAt ?? metadata.createdAt
    ).toISOString(),
    author: getAuthorJsonLd(),
  }

  // Only projects with an app category in their frontmatter are apps.
  if (!metadata.applicationCategory) {
    return {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      ...shared,
    }
  }

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    ...shared,
    applicationCategory: metadata.applicationCategory,
    operatingSystem: "Web",
    ...(metadata.price && {
      offers: {
        "@type": "Offer",
        price: metadata.price,
        priceCurrency: "USD",
      },
    }),
  }
}
