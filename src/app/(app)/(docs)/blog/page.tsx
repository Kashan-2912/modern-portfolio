import type { Metadata } from "next"
import { Suspense } from "react"
import type { CollectionPage, WithContext } from "schema-dts"

import { SITE_INFO } from "@/config/site"
import { PostList } from "@/features/blog/components/post-list"
import { PostListWithSearch } from "@/features/blog/components/post-list-with-search"
import { PostSearchInput } from "@/features/blog/components/post-search-input"
import { getPostPreviews } from "@/features/doc/data/documents"
import type { PostPreview } from "@/features/doc/types/document"
import { pageAlternates, socialMetadata } from "@/lib/social-metadata"

const BLOG_DESCRIPTION =
  "Guides on AI systems, software architecture, Next.js, web scraping, and search (SEO and AEO), plus price comparisons for developer tools."

const BLOG_TITLE = "Blog: AI, Next.js, and Developer Tool Guides"

export const metadata: Metadata = {
  title: { absolute: `${BLOG_TITLE} | Kashan` },
  description: BLOG_DESCRIPTION,
  alternates: pageAlternates("/blog"),
  ...socialMetadata({
    title: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    path: "/blog",
  }),
}

function getBlogCollectionJsonLd(posts: PostPreview[]): WithContext<CollectionPage> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Blog – ${SITE_INFO.name}`,
    description: BLOG_DESCRIPTION,
    url: `${SITE_INFO.url}/blog`,
    inLanguage: "en-US",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_INFO.url}/blog/${post.slug}`,
        name: post.metadata.title,
      })),
    },
  }
}

export default function Page() {
  const allPosts = getPostPreviews()

  return (
    <div className="min-h-svh">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getBlogCollectionJsonLd(allPosts)).replace(
            /</g,
            "\\u003c"
          ),
        }}
      />

      <div className="screen-line-after px-4">
        <h1 className="text-3xl leading-none font-semibold tracking-tight">
          Blog
        </h1>
      </div>

      <div className="p-4">
        <p className="font-mono text-sm text-balance text-muted-foreground">
          {BLOG_DESCRIPTION}
        </p>
      </div>

      <div className="screen-line-before screen-line-after p-2">
        <Suspense
          fallback={
            <div className="flex h-9 w-full rounded-lg border border-input dark:bg-input/30" />
          }
        >
          <PostSearchInput />
        </Suspense>
      </div>

      <Suspense fallback={<PostList posts={allPosts} />}>
        <PostListWithSearch posts={allPosts} />
      </Suspense>

      <div className="h-4" />
    </div>
  )
}
