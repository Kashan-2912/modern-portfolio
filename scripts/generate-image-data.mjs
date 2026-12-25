// Run after adding or replacing a cover image: node scripts/generate-image-data.mjs
// 1. Makes a small JPEG of each project cover for link previews.
// 2. Records the real size of each cover so pages reserve the right space.
import fs from "node:fs"
import path from "node:path"

import sharp from "sharp"

const COVERS = "public/project-showcase"
const SOCIAL = `${COVERS}/og`
const sizes = {}

fs.mkdirSync(SOCIAL, { recursive: true })

for (const file of fs.readdirSync(COVERS)) {
  if (!file.endsWith(".png")) continue
  await sharp(path.join(COVERS, file))
    .resize({ width: 1200, withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(path.join(SOCIAL, file.replace(/\.png$/, ".jpg")))
}

for (const dir of [COVERS, SOCIAL, "public/blogs", "public"]) {
  for (const file of fs.readdirSync(dir)) {
    if (!/\.(png|jpe?g|webp)$/.test(file)) continue
    const { width, height } = await sharp(path.join(dir, file)).metadata()
    sizes[`/${path.posix.join(dir, file).replace(/^public\//, "")}`] = {
      width,
      height,
    }
  }
}

fs.writeFileSync(
  "src/config/image-sizes.json",
  `${JSON.stringify(sizes, null, 2)}\n`
)
