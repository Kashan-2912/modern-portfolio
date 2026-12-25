import type { NextConfig } from "next"
import path from "path"

const nextConfig: NextConfig = {
  reactStrictMode: true,
  trailingSlash: false,
  transpilePackages: ["next-mdx-remote"],
  allowedDevOrigins: [],
  turbopack: {
    root: path.join(__dirname, "."),
  },
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
      },
      {
        protocol: "https",
        hostname: "cdn-images-1.medium.com",
        port: "",
      },
      {
        protocol: "https",
        hostname: "miro.medium.com",
        port: "",
      },
    ],
    qualities: [75, 85, 100],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.itzkashan.dev" }],
        destination: "https://itzkashan.dev/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          { type: "host", value: "itzkashan.dev" },
          { type: "header", key: "x-forwarded-proto", value: "http" },
        ],
        destination: "https://itzkashan.dev/:path*",
        permanent: true,
      },
    ]
  },
  async rewrites() {
    return {
      // Must run before the prerendered article, or the HTML page wins.
      beforeFiles: [
        {
          source: "/blog/:slug((?!rss$)[^/.]+)",
          destination: "/doc.mdx/:slug",
          has: [
            {
              type: "header",
              key: "accept",
              value: "(?<accept>.*text/markdown.*)",
            },
          ],
        },
      ],
      afterFiles: [
        {
          source: "/blog/:slug.mdx",
          destination: "/doc.mdx/:slug",
        },
        {
          source: "/rss",
          destination: "/blog/rss",
        },
      ],
      fallback: [],
    }
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            // Prevents MIME type sniffing, reducing the risk of malicious file uploads
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            // Protects against clickjacking attacks by preventing your site from being embedded in iframes.
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            // Controls how much referrer information is included with requests, balancing security and functionality.
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
}

export default nextConfig
