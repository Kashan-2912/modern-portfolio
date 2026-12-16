import { getTableOfContents } from "fumadocs-core/content/toc"
import { ArrowLeftIcon } from "lucide-react"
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
import { PROJECTS } from "@/features/portfolio/data/projects"
import { USER } from "@/features/portfolio/data/user"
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

  const { title, description, createdAt } = doc.metadata
  const projectUrl = `/projects/${doc.slug}`
  const image = doc.metadata.image || projectInfo?.cover
  const ogImage =
    image ||
    `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`

  return {
    title,
    description,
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
        alt: title,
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

      <Prose className="px-4">
        <h1 className="screen-line-after text-3xl font-semibold tracking-tight">
          {doc.metadata.title}
        </h1>

        <p className="text-muted-foreground">{doc.metadata.description}</p>

        {coverImage && (
          <FramedImage
            src={coverImage}
            alt={doc.metadata.title}
            className="w-full"
          />
        )}

        <InlineTOC items={toc} />

        <div>
          <MDX code={doc.content} />
        </div>
      </Prose>

      <div className="screen-line-before h-4 w-full" />
    </>
  )
}

function getProjectJsonLd(
  doc: { metadata: { title: string; description: string; image?: string; createdAt: string; updatedAt?: string }; slug: string },
  projectInfo?: { cover?: string; url?: string }
): WithContext<SoftwareApplication> {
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
    url: `${SITE_INFO.url}/projects/${doc.slug}`,
    datePublished: new Date(doc.metadata.createdAt).toISOString(),
    ...(doc.metadata.updatedAt && {
      dateModified: new Date(doc.metadata.updatedAt).toISOString(),
    }),
    author: {
      "@type": "Person",
      name: USER.displayName,
      identifier: USER.username,
      url: SITE_INFO.url,
      image: toAbsoluteUrl(USER.avatar, SITE_INFO.url),
    },
    applicationCategory: "WebApplication",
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
