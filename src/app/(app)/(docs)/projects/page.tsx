import type { Metadata } from "next"
import type { CollectionPage, WithContext } from "schema-dts"

import { JsonLd } from "@/components/json-ld"
import { SITE_INFO } from "@/config/site"
import { ProjectCardItem } from "@/features/portfolio/components/projects/project-card-item"
import { PROJECTS } from "@/features/portfolio/data/projects"
import { getBreadcrumbJsonLd, PERSON_ID } from "@/lib/schema"
import { pageAlternates, socialMetadata } from "@/lib/social-metadata"

const TITLE = "Projects: SaaS Products, AI Apps, and Client Work"
const DESCRIPTION =
  "Startups, AI apps, client sites, and open-source projects by M. Kashan Ashraf. Each case study covers the features, tech stack, and links."

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Kashan` },
  description: DESCRIPTION,
  alternates: pageAlternates("/projects"),
  ...socialMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/projects",
  }),
}

function getProjectsJsonLd(): WithContext<CollectionPage> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    description: DESCRIPTION,
    url: `${SITE_INFO.url}/projects`,
    inLanguage: "en-US",
    author: { "@id": PERSON_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: PROJECTS.length,
      itemListElement: PROJECTS.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_INFO.url}/projects/${project.slug}`,
        name: project.title,
      })),
    },
  }
}

export default function ProjectsPage() {
  return (
    <div className="min-h-svh">
      <JsonLd data={getProjectsJsonLd()} />
      <JsonLd
        data={getBreadcrumbJsonLd([{ name: "Projects", path: "/projects" }])}
      />

      <div className="screen-line-after px-4">
        <h1 className="text-3xl leading-none font-semibold tracking-tight">
          Projects
        </h1>
      </div>

      <div className="p-4">
        <p className="font-mono text-sm text-balance text-muted-foreground">
          {PROJECTS.length} startups, AI apps, client sites, and open-source
          projects. Open one to see what it does and how it was built.
        </p>
      </div>

      <div className="screen-line-before relative pt-4">
        <div className="absolute inset-0 -z-1 grid grid-cols-1 gap-4 max-sm:hidden sm:grid-cols-2">
          <div className="border-r border-edge" />
          <div className="border-l border-edge" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PROJECTS.map((project) => (
            <ProjectCardItem key={project.id} project={project} />
          ))}
        </div>
      </div>

      <div className="h-4" />
    </div>
  )
}
