import { SITE_INFO } from "@/config/site"
import { getAllDocs } from "@/features/doc/data/documents"

const allPosts = getAllDocs()

const content = `# ${SITE_INFO.name}

> ${SITE_INFO.description} Portfolio, technical writing on AI, software architecture, Next.js, and SEO/AEO.

- [About](${SITE_INFO.url}/about.md): A quick intro to me, my tech stack, and how to connect.
- [Experience](${SITE_INFO.url}/experience.md): Highlights from my career and key roles I've taken on.
- [Projects](${SITE_INFO.url}/projects.md): Selected projects that show my skills and creativity.
- [Certifications](${SITE_INFO.url}/certifications.md): Certifications and credentials I've earned.
- [Newsletter — The Art of Visibility](https://itzkashan.substack.com/): Technical writing on AI, SEO, and Answer Engine Optimization (AEO).

## Blog

${allPosts.map((item) => `- [${item.metadata.title}](${SITE_INFO.url}/blog/${item.slug}.mdx): ${item.metadata.description}`).join("\n")}
`

export const revalidate = false
export const dynamic = "force-static"

export async function GET() {
  return new Response(content, {
    headers: {
      "Content-Type": "text/markdown;charset=utf-8",
    },
  })
}
