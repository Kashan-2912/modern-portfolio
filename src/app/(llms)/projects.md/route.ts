import { SITE_INFO } from "@/config/site"
import { PROJECTS } from "@/features/portfolio/data/projects"

const content = `# Projects

${PROJECTS.map((item) => {
  const skills = `\n\nSkills: ${item.skills.join(", ")}`
  const caseStudy = item.slug ? `\nCase Study: ${SITE_INFO.url}/projects/${item.slug}` : ""
  const github = item.github ? `\nGitHub: ${item.github}` : ""
  const description = item.description ? `\n\n${item.description.trim()}` : ""
  return `## ${item.title}\n\nProject URL: ${item.link}${caseStudy}${github}${skills}${description}`
}).join("\n\n")}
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
