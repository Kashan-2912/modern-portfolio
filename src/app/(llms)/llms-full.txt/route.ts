import { format } from "date-fns"

import { SITE_INFO } from "@/config/site"
import { getAllDocs } from "@/features/doc/data/documents"
import { getLLMText } from "@/features/doc/lib/get-llm-text"
import { CERTIFICATIONS } from "@/features/portfolio/data/certifications"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { PROJECTS } from "@/features/portfolio/data/projects"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { TECH_STACK } from "@/features/portfolio/data/tech-stack"
import { USER } from "@/features/portfolio/data/user"

const allPosts = getAllDocs()

const aboutText = `## About

${USER.about.trim()}

### Personal Information

- First Name: ${USER.firstName}
- Last Name: ${USER.lastName}
- Display Name: ${USER.displayName}
- Location: ${USER.address}
- Website: ${USER.website}

### Social Links

${SOCIAL_LINKS.map((item) => `- [${item.title}](${item.href})`).join("\n")}

### Tech Stack

${TECH_STACK.map((item) => `- [${item.title}](${item.href})`).join("\n")}\n`

const experienceText = `## Experience

${EXPERIENCES.map((item) =>
  item.positions
    .map((position) => {
      const skills = position.skills?.map((skill) => skill).join(", ") || "N/A"
      return `### ${position.title} | ${item.companyName}\n\nDuration: ${position.employmentPeriod.start} - ${position.employmentPeriod.end || "Present"}\n\nSkills: ${skills}\n\n${position.description?.trim()}`
    })
    .join("\n\n")
).join("\n\n")}
`

const projectsText = `## Projects

${PROJECTS.map((item) => {
  const skills = `\n\nSkills: ${item.skills.join(", ")}`
  const caseStudy = item.slug ? `\nCase Study: ${SITE_INFO.url}/projects/${item.slug}` : ""
  const github = item.github ? `\nGitHub: ${item.github}` : ""
  const description = item.description ? `\n\n${item.description.trim()}` : ""
  return `### ${item.title}\n\nProject URL: ${item.link}${caseStudy}${github}${skills}${description}`
}).join("\n\n")}
`

const certificationsText = `## Certifications

${CERTIFICATIONS.map((item) => `- [${item.title}](${item.credentialURL})`).join("\n")}`

async function getBlogContent() {
  const text = await Promise.all(
    allPosts.map(
      async (item) =>
        `---\ntitle: "${item.metadata.title}"\ndescription: "${item.metadata.description}"\nlast_updated: "${format(new Date(item.metadata.updatedAt), "MMMM d, yyyy")}"\nsource: "${SITE_INFO.url}/blog/${item.slug}"\n---\n\n${await getLLMText(item)}`
    )
  )
  return text.join("\n\n")
}

async function getContent() {
  return `<SYSTEM>This document contains comprehensive information about ${USER.displayName}'s professional profile, portfolio, and blog content. It includes personal details, work experience, projects, achievements, certifications, and all published blog posts. This data is formatted for consumption by Large Language Models (LLMs) to provide accurate and up-to-date information about ${USER.displayName}'s background, skills, and expertise as a Full Stack SaaS, Product & AI Agents Developer.</SYSTEM>

# ${USER.displayName}

> ${USER.bio}

${aboutText}
${experienceText}
${projectsText}
${certificationsText}

## Tools

- [Tools](${SITE_INFO.url}/tools)
- [Apify pricing calculator (2027)](${SITE_INFO.url}/tools/apify-cost-calculator): Estimate the monthly cost of popular Apify Actors or your own scraper on the Free, Starter, Scale, and Business plans.
- [AI podcast & video editor cost calculator (2027)](${SITE_INFO.url}/tools/ai-podcast-video-editor-cost-calculator): Compare monthly and annual pricing across Async (Podcastle), Descript, Riverside, CapCut Pro, and VEED by media hours and seats.
- [Residential proxy cost calculator (2027)](${SITE_INFO.url}/tools/residential-proxy-cost-calculator): Estimate monthly residential proxy bandwidth with retry overhead and compare Bright Data, Oxylabs, SmartProxy, IPRoyal, and Webshare.
- [Newsletter platform cost calculator](${SITE_INFO.url}/tools/newsletter-cost-calculator): Compare MailCheap and six alternatives by active readers, issues per month and extra sends.

## Blog

${await getBlogContent()}`
}

export const revalidate = false
export const dynamic = "force-static"

export async function GET() {
  return new Response(await getContent(), {
    headers: {
      "Content-Type": "text/markdown;charset=utf-8",
      "X-Robots-Tag": "noindex, follow",
    },
  })
}
