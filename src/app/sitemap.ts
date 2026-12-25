import type { MetadataRoute } from "next"

import { SITE_INFO } from "@/config/site"
import { getAllDocs } from "@/features/doc/data/documents"
import { getAllProjectDocs } from "@/features/project/data/project-documents"

/** Change a date here only when that page's own content changes. */
const STATIC_PAGES = {
  "/about": "2026-12-25",
  "/affiliate-disclosure": "2026-12-25",
  "/privacy": "2026-12-25",
  "/testimonials": "2026-12-25",
  "/tools": "2026-12-25",
  "/tools/apify-cost-calculator": "2026-12-25",
  "/tools/newsletter-cost-calculator": "2026-12-25",
  "/tools/residential-proxy-cost-calculator": "2026-12-25",
  "/tools/ai-podcast-video-editor-cost-calculator": "2026-12-25",
}

const toIso = (date: string) => new Date(date).toISOString()

/** ISO strings sort by time, so the last one is the newest. */
const latest = (entries: { lastModified: string }[]) =>
  entries.map((entry) => entry.lastModified).sort().at(-1)

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllDocs().map((post) => ({
    url: `${SITE_INFO.url}/blog/${post.slug}`,
    lastModified: toIso(post.metadata.updatedAt),
  }))

  const projects = getAllProjectDocs().map((project) => ({
    url: `${SITE_INFO.url}/projects/${project.slug}`,
    lastModified: toIso(
      project.metadata.updatedAt ?? project.metadata.createdAt
    ),
  }))

  return [
    { url: SITE_INFO.url, lastModified: latest([...posts, ...projects]) },
    { url: `${SITE_INFO.url}/blog`, lastModified: latest(posts) },
    { url: `${SITE_INFO.url}/projects`, lastModified: latest(projects) },
    ...Object.entries(STATIC_PAGES).map(([path, date]) => ({
      url: `${SITE_INFO.url}${path}`,
      lastModified: toIso(date),
    })),
    ...posts,
    ...projects,
  ]
}
