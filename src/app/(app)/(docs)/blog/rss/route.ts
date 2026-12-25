import { SITE_INFO } from "@/config/site"
import { getAllDocs } from "@/features/doc/data/documents"

export const revalidate = false
export const dynamic = "force-static"

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

export function GET() {
  // Feed readers expect newest first, so pinned posts are not moved to the top.
  const posts = [...getAllDocs()].sort(
    (a, b) =>
      new Date(b.metadata.createdAt).getTime() -
      new Date(a.metadata.createdAt).getTime()
  )
  const lastUpdated = Math.max(
    ...posts.map((post) => new Date(post.metadata.updatedAt).getTime())
  )

  const itemsXml = posts
    .map((post) => {
      const url = `${SITE_INFO.url}/blog/${post.slug}`
      return `    <item>
      <title>${escapeXml(post.metadata.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.metadata.description || "")}</description>
      <pubDate>${new Date(post.metadata.createdAt).toUTCString()}</pubDate>
    </item>`
    })
    .join("\n")

  const rssFeed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`Blog | ${SITE_INFO.name}`)}</title>
    <link>${SITE_INFO.url}/blog</link>
    <atom:link href="${SITE_INFO.url}/rss" rel="self" type="application/rss+xml" />
    <description>Articles on AI, software architecture, Next.js, and developer tools.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date(lastUpdated).toUTCString()}</lastBuildDate>
${itemsXml}
  </channel>
</rss>`

  return new Response(rssFeed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "X-Robots-Tag": "noindex, follow",
    },
  })
}
