import { format } from "date-fns"
import { getTableOfContents } from "fumadocs-core/content/toc"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type {
  BlogPosting as PageSchema,
  BreadcrumbList,
  FAQPage,
  WithContext,
} from "schema-dts"

import { FramedImage } from "@/components/embed"
import { InlineTOC } from "@/components/inline-toc"
import { MDX } from "@/components/mdx"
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
import type { Doc } from "@/features/doc/types/document"
import { USER } from "@/features/portfolio/data/user"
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
    title,
    description,
    alternates: {
      canonical: postUrl,
    },
    openGraph: {
      title,
      description,
      url: postUrl,
      type: "article",
      publishedTime: new Date(createdAt).toISOString(),
      modifiedTime: new Date(updatedAt).toISOString(),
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

function getWordCount(content: string): number {
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`[\]()]/g, " ")
    .trim()
  if (!plain) return 0
  return plain.split(/\s+/).length
}

function getReadingTimeMinutes(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / 220))
}

function stripMarkdownFormatting(text: string): string {
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

function extractFaqsFromMdx(
  content: string
): Array<{ question: string; answer: string }> {
  const faqHeadingMatch = /^##\s+Frequently Asked Questions.*$/im.exec(content)
  if (!faqHeadingMatch) return []

  const afterFaqHeading = content.slice(
    faqHeadingMatch.index + faqHeadingMatch[0].length
  )
  // Stop at the next H2 heading if there is one (e.g. ## Final Thoughts)
  const nextH2Match = /^##\s+/m.exec(afterFaqHeading)
  const faqSection = nextH2Match
    ? afterFaqHeading.slice(0, nextH2Match.index)
    : afterFaqHeading

  const questionRegex = /^###\s+(.+)$/gm
  const matches = [...faqSection.matchAll(questionRegex)]
  const faqs: Array<{ question: string; answer: string }> = []

  for (let i = 0; i < matches.length; i++) {
    const current = matches[i]
    const next = matches[i + 1]
    const question = stripMarkdownFormatting(current[1])
    const rawBlock = faqSection.slice(
      (current.index ?? 0) + current[0].length,
      next ? next.index : faqSection.length
    )
    const answerLines = rawBlock
      .split(/\r?\n/)
      .filter((line) => {
        const trimmed = line.trim()
        return (
          trimmed !== "---" &&
          !trimmed.startsWith("<") &&
          !trimmed.startsWith("*Enjoyed") &&
          !trimmed.startsWith("*Building") &&
          !trimmed.startsWith("*Have you")
        )
      })
      .join(" ")
    const answer = stripMarkdownFormatting(answerLines)
    if (question && answer) {
      faqs.push({ question, answer })
    }
  }

  return faqs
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
  }
}

function getBreadcrumbJsonLd(doc: Doc): WithContext<BreadcrumbList> {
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
        name: "Blog",
        item: `${SITE_INFO.url}/blog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: doc.metadata.title,
        item: `${SITE_INFO.url}${getDocUrl(doc)}`,
      },
    ],
  }
}

function getFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>
): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  }
}

function getRelatedDocs(allDocs: Doc[], current: Doc): Doc[] {
  const others = allDocs.filter((item) => item.slug !== current.slug)
  const sameCategory = current.metadata.category
    ? others.filter((item) => item.metadata.category === current.metadata.category)
    : []
  const remainder = others.filter((item) => !sameCategory.includes(item))
  return [...sameCategory, ...remainder].slice(0, 3)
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getPageJsonLd(doc)).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getBreadcrumbJsonLd(doc)).replace(
            /</g,
            "\\u003c"
          ),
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

      <PostKeyboardShortcuts basePath="/blog" previous={previous} next={next} />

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

      <Prose className="px-4">
        <h1 className="screen-line-after text-3xl font-semibold tracking-tight">
          {doc.metadata.title}
        </h1>

        <p className="text-muted-foreground">{doc.metadata.description}</p>

        <div className="not-prose mb-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-muted-foreground">
          <span>{USER.displayName}</span>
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

        {doc.metadata.image && (
          <FramedImage
            src={doc.metadata.image}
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

      {relatedDocs.length > 0 && (
        <section
          aria-labelledby="related-articles-heading"
          className="screen-line-before px-4 py-6"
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
