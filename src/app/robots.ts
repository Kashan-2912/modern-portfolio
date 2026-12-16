import type { MetadataRoute } from "next"

import { SITE_INFO } from "@/config/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "OAI-SearchBot", allow: "/" },
      { userAgent: "ChatGPT-User", allow: "/" },
      { userAgent: "Claude-SearchBot", allow: "/" },
      { userAgent: "Claude-User", allow: "/" },
      { userAgent: "PerplexityBot", allow: "/" },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/vcard/", "/rss", "/blog/rss"],
      },
    ],
    sitemap: `${SITE_INFO.url}/sitemap.xml`,
  }
}