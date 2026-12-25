import { format } from "date-fns"
import { getTableOfContents } from "fumadocs-core/content/toc"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { BlogPosting as PageSchema, WithContext } from "schema-dts"

import { FramedImage } from "@/components/embed"
import { InlineTOC } from "@/components/inline-toc"
import { JsonLd } from "@/components/json-ld"
import { MDX } from "@/components/mdx"
import { AffiliateDisclosure } from "@/components/monetization/affiliate-disclosure"
import { Button } from "@/components/ui/button"
import { Prose } from "@/components/ui/typography"
import { SITE_INFO, X_USERNAME } from "@/config/site"
import { PostKeyboardShortcuts } from "@/features/blog/components/post-keyboard-shortcuts"
import { LLMCopyButtonWithViewOptions } from "@/features/blog/components/post-page-actions"
import { PostShareMenu } from "@/features/blog/components/post-share-menu"
import {
  findNeighbour,
  getAllDocs,
  getDocBySlug,
} from "@/features/doc/data/documents"
import {
  extractFaqsFromMdx,
  getFaqJsonLd,
  getReadingTimeMinutes,
  getWordCount,
} from "@/features/doc/lib/seo-utils"
import type { Doc } from "@/features/doc/types/document"
import { USER } from "@/features/portfolio/data/user"
import { getPublicImageSize } from "@/lib/public-image"
import { getAuthorJsonLd, getBreadcrumbJsonLd, WEBSITE_ID } from "@/lib/schema"
import { pageAlternates } from "@/lib/social-metadata"
import { cn } from "@/lib/utils"
import { toAbsoluteUrl } from "@/utils/url"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  const docs = getAllDocs()
  return docs.map((doc) => ({ slug: doc.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const slug = (await params).slug
  const doc = getDocBySlug(slug)

  if (!doc) {
    return notFound()
  }

  const { title, description, image, imageAlt, createdAt, updatedAt } =
    doc.metadata

  const postUrl = getDocUrl(doc)
  const ogImage =
    image ||
    `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`

  return {
    // The site name would push most titles past what search results show.
    title: { absolute: title },
    description,
    alternates: pageAlternates(postUrl, { "text/markdown": `${postUrl}.mdx` }),
    openGraph: {
      siteName: SITE_INFO.name,
      locale: "en_US",
      authors: [`${SITE_INFO.url}/about`],
      title,
      description,
      url: postUrl,
      type: "article",
      publishedTime: new Date(createdAt).toISOString(),
      modifiedTime: new Date(updatedAt).toISOString(),
      images: {
        url: ogImage,
        ...getPublicImageSize(ogImage),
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

function getPageJsonLd(doc: Doc): WithContext<PageSchema> {
  const postUrl = `${SITE_INFO.url}${getDocUrl(doc)}`
  const imageUrl =
    doc.metadata.image ||
    `/og/simple?title=${encodeURIComponent(doc.metadata.title)}&description=${encodeURIComponent(doc.metadata.description)}`
  const wordCount = getWordCount(doc.content)

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: doc.metadata.title,
    description: doc.metadata.description,
    image: toAbsoluteUrl(imageUrl, SITE_INFO.url),
    url: postUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
    inLanguage: "en-US",
    wordCount,
    datePublished: new Date(doc.metadata.createdAt).toISOString(),
    dateModified: new Date(doc.metadata.updatedAt).toISOString(),
    author: getAuthorJsonLd(),
    publisher: getAuthorJsonLd(),
    isPartOf: { "@id": WEBSITE_ID },
  }
}

const getSlugWords = (slug: string) =>
  new Set(slug.split("-").filter((word) => word.length > 2))

/**
 * Three posts to read next: same category and shared slug words score highest.
 * Ties go to the posts that follow this one, so older posts also get links.
 */
function getRelatedDocs(allDocs: Doc[], current: Doc): Doc[] {
  const words = getSlugWords(current.slug)
  const start = allDocs.findIndex((item) => item.slug === current.slug)
  const others = [...allDocs.slice(start + 1), ...allDocs.slice(0, start)]

  const score = (item: Doc) => {
    const shared = [...getSlugWords(item.slug)].filter((word) =>
      words.has(word)
    ).length
    const sameCategory =
      Boolean(current.metadata.category) &&
      item.metadata.category === current.metadata.category
    return shared + (sameCategory ? 2 : 0)
  }

  return others
    .map((item) => ({ item, score: score(item) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ item }) => item)
}

export default async function Page({
  params,
}: {
  params: Promise<{
    slug: string
  }>
}) {
  const slug = (await params).slug
  const doc = getDocBySlug(slug)

  if (!doc) {
    notFound()
  }

  const toc = getTableOfContents(doc.content)

  const allDocs = getAllDocs()
  const { previous, next } = findNeighbour(allDocs, slug)
  const relatedDocs = getRelatedDocs(allDocs, doc)
  const faqs = extractFaqsFromMdx(doc.content)
  const readingTime = getReadingTimeMinutes(getWordCount(doc.content))
  const showUpdatedDate =
    String(doc.metadata.updatedAt) !== String(doc.metadata.createdAt)

  return (
    <>
      <JsonLd data={getPageJsonLd(doc)} />
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Blog", path: "/blog" },
          { name: doc.metadata.title, path: getDocUrl(doc) },
        ])}
      />
      {faqs.length > 0 && <JsonLd data={getFaqJsonLd(faqs)} />}

      <PostKeyboardShortcuts basePath="/blog" previous={previous?.slug ?? null} next={next?.slug ?? null} />

      <div className="flex items-center justify-between p-2 pl-4">
        <Button
          className="h-7 gap-2 border-none px-0 font-mono text-muted-foreground hover:text-foreground"
          variant="link"
          size="sm"
          asChild
        >
          <Link href="/blog">
            <ArrowLeftIcon />
            Blog
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          <LLMCopyButtonWithViewOptions
            markdownUrl={`${getDocUrl(doc)}.mdx`}
            isComponent={doc.metadata.category === "components"}
          />

          <PostShareMenu title={doc.metadata.title} url={getDocUrl(doc)} />

          {previous && (
            <Button
              className="size-7 border-none"
              variant="secondary"
              size="icon-sm"
              asChild
              title="Previous Post"
            >
              <Link href={`/blog/${previous.slug}`}>
                <ArrowLeftIcon />
                <span className="sr-only">Previous</span>
              </Link>
            </Button>
          )}

          {next && (
            <Button
              className="size-7 border-none"
              variant="secondary"
              size="icon-sm"
              asChild
              title="Next Post"
            >
              <Link href={`/blog/${next.slug}`}>
                <span className="sr-only">Next</span>
                <ArrowRightIcon />
              </Link>
            </Button>
          )}
        </div>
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

        <div className="not-prose mb-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-muted-foreground">
          <span>
            By{" "}
            <Link
              href="/about"
              rel="author"
              className="underline underline-offset-4 hover:text-foreground"
            >
              {USER.displayName}
            </Link>
          </span>
          <span aria-hidden>·</span>
          <time dateTime={new Date(doc.metadata.createdAt).toISOString()}>
            {format(new Date(doc.metadata.createdAt), "MMM d, yyyy")}
          </time>
          {showUpdatedDate && (
            <>
              <span aria-hidden>·</span>
              <span>
                Updated{" "}
                <time dateTime={new Date(doc.metadata.updatedAt).toISOString()}>
                  {format(new Date(doc.metadata.updatedAt), "MMM d, yyyy")}
                </time>
              </span>
            </>
          )}
          <span aria-hidden>·</span>
          <span>{readingTime} min read</span>
        </div>

        <AffiliateDisclosure content={doc.content} />

        {doc.metadata.image && (
          <FramedImage
            src={doc.metadata.image}
            alt={doc.metadata.imageAlt || doc.metadata.title}
            caption={doc.metadata.imageCaption}
            {...getPublicImageSize(doc.metadata.image)}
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

      <section aria-label="About the author" className="screen-line-before px-4 py-6">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Written by{" "}
          <Link
            href="/about"
            className="font-medium text-foreground underline underline-offset-4"
          >
            {USER.displayName}
          </Link>
          , a full-stack developer in Islamabad, Pakistan, and co-founder and CTO
          of Grothiv. Found a mistake?{" "}
          <Link href="/about#corrections" className="underline underline-offset-4">
            Tell me and I’ll fix it
          </Link>
          .
        </p>
      </section>

      {relatedDocs.length > 0 && (
        <section
          aria-labelledby="related-articles-heading"
          className="screen-line-before px-4 py-8"
        >
          <h2
            id="related-articles-heading"
            className="mb-3 font-mono text-xs font-medium tracking-wider uppercase text-muted-foreground"
          >
            Related Articles
          </h2>
          <ul className="divide-y divide-edge rounded-xl border border-edge">
            {relatedDocs.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/blog/${item.slug}`}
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

function getDocUrl(doc: Doc) {
  const isComponent = doc.metadata.category === "components"
  return isComponent ? `/components/${doc.slug}` : `/blog/${doc.slug}`
}
