import { BoxIcon, GithubIcon, InfinityIcon, LinkIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import {
  Collapsible,
  CollapsibleChevronsIcon,
} from "@/components/base/collapsible-animated"
import {
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/base/ui/collapsible"
import { getSkillIcon } from "@/components/icons"
import { ProseMono } from "@/components/ui/typography"
import { UTM_PARAMS } from "@/config/site"
import { addQueryParams } from "@/utils/url"

import type { Project } from "../../types/projects"

export function ProjectItem({
  className,
  project,
}: {
  className?: string
  project: Project
}) {
  const { start, end } = project.period
  const isOngoing = !end || end === "Present"
  const isSinglePeriod = end === start

  return (
    <Collapsible className={className} defaultOpen={project.isExpanded}>
      <div className="flex items-center hover:bg-accent-muted">
        {project.logo ? (
          project.logoDark ? (
            <>
              <Image
                src={project.logo}
                alt={project.title}
                width={32}
                height={32}
                quality={100}
                className="mx-4 hidden size-6 shrink-0 select-none [html.light_&]:flex"
                unoptimized
                aria-hidden
              />
              <Image
                src={project.logoDark}
                alt={project.title}
                width={32}
                height={32}
                quality={100}
                className="mx-4 hidden size-6 shrink-0 select-none [html.dark_&]:flex"
                unoptimized
                aria-hidden
              />
            </>
          ) : (
            <Image
              src={project.logo}
              alt={project.title}
              width={32}
              height={32}
              quality={100}
              className="mx-4 flex size-6 shrink-0 select-none"
              unoptimized
              aria-hidden
            />
          )
        ) : (
          <div className="mx-4 flex size-6 shrink-0 items-center justify-center rounded-lg border border-muted-foreground/15 bg-muted text-muted-foreground ring-1 ring-edge ring-offset-1 ring-offset-background select-none">
            <BoxIcon className="size-4" />
          </div>
        )}

        <div className="flex-1 border-l border-dashed border-edge">
          <CollapsibleTrigger className="flex w-full items-center gap-2 p-4 pr-2 text-left">
            <div className="flex-1">
              <h3 className="mb-1 flex flex-wrap items-center gap-2 leading-snug font-medium text-balance">
                {project.title}
                {project.badge && (
                  <span className="inline-flex items-center rounded-full border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-orange-600 dark:text-orange-400">
                    {project.badge}
                  </span>
                )}
                {isOngoing && (
                  <span className="relative flex items-center justify-center">
                    <span className="absolute inline-flex size-3 animate-ping rounded-full bg-info opacity-50" />
                    <span className="relative inline-flex size-2 rounded-full bg-info" />
                    <span className="sr-only">Ongoing</span>
                  </span>
                )}
              </h3>

              <dl className="text-sm text-muted-foreground">
                <dt className="sr-only">Period</dt>
                <dd className="flex items-center gap-0.5">
                  <span>{start}</span>
                  {!isSinglePeriod && (
                    <>
                      <span className="font-mono">—</span>
                      {isOngoing ? (
                        <>
                          <InfinityIcon className="size-4.5 translate-y-[0.5px]" />
                          <span className="sr-only">Present</span>
                        </>
                      ) : (
                        <span>{end}</span>
                      )}
                    </>
                  )}
                </dd>
              </dl>
            </div>

            <a
              className="relative flex size-6 shrink-0 items-center justify-center text-muted-foreground after:absolute after:-inset-2 hover:text-foreground"
              href={addQueryParams(project.link, UTM_PARAMS)}
              target="_blank"
              rel="noopener"
              title="Open Project Link"
            >
              <LinkIcon className="pointer-events-none size-4" />
              <span className="sr-only">Open Project Link</span>
            </a>

            {project.github && (
              <a
                className="relative flex size-6 shrink-0 items-center justify-center text-muted-foreground after:absolute after:-inset-2 hover:text-foreground"
                href={project.github}
                target="_blank"
                rel="noopener"
                title="View on GitHub"
              >
                <GithubIcon className="pointer-events-none size-4" />
                <span className="sr-only">View on GitHub</span>
              </a>
            )}

            <div className="shrink-0 text-muted-foreground [&_svg]:size-4">
              <CollapsibleChevronsIcon duration={0.15} />
            </div>
          </CollapsibleTrigger>
        </div>
      </div>

      <CollapsibleContent className="overflow-hidden">
        <div className="space-y-4 border-t border-edge p-4">
          {project.description && (
            <ProseMono>
              <SimpleDescription text={project.description} />
            </ProseMono>
          )}

          {project.slug && (
            <Link
              href={`/projects/${project.slug}`}
              className="inline-block text-sm font-medium underline underline-offset-4"
            >
              Read the {project.title} case study
            </Link>
          )}

          {project.skills.length > 0 && (
            <ul className="flex flex-wrap gap-2 text-muted-foreground">
              {project.skills.map((skill, index) => (
                <li
                  key={index}
                  title={skill}
                >
                  {getSkillIcon(skill)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function SimpleDescription({ text }: { text: string }) {
  const lines = text.split("\n").filter((line) => line.trim())
  const bullets = lines.filter((line) => line.trim().startsWith("- "))
  const nonBullets = lines.filter((line) => !line.trim().startsWith("- "))

  return (
    <>
      {nonBullets.length > 0 && (
        <p>{nonBullets.map((line) => line.trim()).join(" ")}</p>
      )}
      {bullets.length > 0 && (
        <ul>
          {bullets.map((line, i) => (
            <li key={i}>{line.trim().replace(/^- /, "")}</li>
          ))}
        </ul>
      )}
    </>
  )
}

