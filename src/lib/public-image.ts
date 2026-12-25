import fs from "fs"
import path from "path"

import sizes from "@/config/image-sizes.json"

type Size = { width: number; height: number }

const FALLBACK: Size = { width: 1200, height: 630 }

/** Real pixel size of a file in /public, so pages reserve the right space. */
export function getPublicImageSize(src: string): Size {
  return (sizes as Record<string, Size>)[src] ?? FALLBACK
}

/** The small JPEG made for link previews, or the original if there is none. */
export function getSocialImage(src: string): string {
  const name = path.basename(src, path.extname(src))
  const social = `/project-showcase/og/${name}.jpg`
  return fs.existsSync(path.join(process.cwd(), "public", social))
    ? social
    : src
}
