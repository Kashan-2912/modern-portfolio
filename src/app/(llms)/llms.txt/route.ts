import { SITE_INFO } from "@/config/site"
import { getAllDocs } from "@/features/doc/data/documents"
import { getAllProjectDocs } from "@/features/project/data/project-documents"

const allPosts = getAllDocs()
const allProjects = getAllProjectDocs()

const content = `# ${SITE_INFO.name}

> ${SITE_INFO.description} Portfolio, technical writing on AI, software architecture, Next.js, and SEO/AEO.

- [About](${SITE_INFO.url}/about.md): A quick intro to me, my tech stack, and how to connect.
- [Experience](${SITE_INFO.url}/experience.md): Highlights from my career and key roles I've taken on.
- [Projects](${SITE_INFO.url}/projects.md): Selected projects that show my skills and creativity.
- [Certifications](${SITE_INFO.url}/certifications.md): Certifications and credentials I've earned.
- [Full Context (llms-full.txt)](${SITE_INFO.url}/llms-full.txt): Complete single-file portfolio, case studies, and full blog text for LLM retrieval.
- [Newsletter: The Art of Visibility](https://itzkashan.substack.com/): Technical writing on AI, SEO, and Answer Engine Optimization (AEO).

## Tools

- [Tools](${SITE_INFO.url}/tools)
- [Apify pricing calculator (2027)](${SITE_INFO.url}/tools/apify-cost-calculator): Estimate the monthly cost of popular Apify Actors or your own scraper on the Free, Starter, Scale, and Business plans.
- [AI podcast & video editor cost calculator (2027)](${SITE_INFO.url}/tools/ai-podcast-video-editor-cost-calculator): Compare monthly and annual pricing across Async (Podcastle), Descript, Riverside, CapCut Pro, and VEED by media hours and seats.
- [Residential proxy cost calculator (2027)](${SITE_INFO.url}/tools/residential-proxy-cost-calculator): Estimate monthly residential proxy bandwidth with retry overhead and compare Bright Data, Oxylabs, SmartProxy, IPRoyal, and Webshare.
- [Newsletter platform cost calculator](${SITE_INFO.url}/tools/newsletter-cost-calculator): Compare MailCheap and six alternatives by active readers, issues per month and extra sends.

## Blog

${allPosts.map((item) => `- [${item.metadata.title}](${SITE_INFO.url}/blog/${item.slug}.mdx): ${item.metadata.description}`).join("\n")}

## Selected Project Case Studies

${allProjects.map((item) => `- [${item.metadata.title}](${SITE_INFO.url}/projects/${item.slug}): ${item.metadata.description}`).join("\n")}
`

export const revalidate = false
export const dynamic = "force-static"

export async function GET() {
  return new Response(content, {
    headers: {
      "Content-Type": "text/markdown;charset=utf-8",
      "X-Robots-Tag": "noindex, follow",
    },
  })
}
