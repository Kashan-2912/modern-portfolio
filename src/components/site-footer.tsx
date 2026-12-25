import { RssIcon } from "lucide-react"
import Link from "next/link"

import { SITE_INFO, SOURCE_CODE_GITHUB_URL } from "@/config/site"
import { cn } from "@/lib/utils"

import { Icons } from "./icons"

const FOOTER_LINKS = [
  { title: "Blog", href: "/blog" },
  { title: "Projects", href: "/projects" },
  { title: "Tools", href: "/tools" },
  { title: "About", href: "/about" },
  { title: "Affiliate disclosure", href: "/affiliate-disclosure" },
  { title: "Privacy", href: "/privacy" },
]

export function SiteFooter({
  width = "default",
}: {
  width?: "default" | "wide"
}) {
  return (
    <footer className="max-w-screen overflow-x-hidden px-2">
      <div
        data-width={width}
        className="screen-line-before mx-auto border-x border-edge pt-4 data-[width=wide]:container data-[width=default]:md:max-w-3xl"
      >
        <nav aria-label="Footer" className="mb-4 px-4">
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 font-mono text-sm text-muted-foreground">
            {FOOTER_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="underline-offset-4 transition-[color] hover:text-foreground hover:underline"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="mb-1 px-4 text-center font-mono text-sm text-balance text-muted-foreground">
          Inspired by{" "}
          <a
            className="underline transition-[color] hover:text-foreground"
            href="https://chanhdai.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            chanhdai
          </a>{" "}
          design
        </p>

        <p className="mb-4 px-4 text-center font-mono text-sm text-balance text-muted-foreground">
          The source code is available on{" "}
          <a
            className="link transition-[color] hover:text-foreground"
            href={SOURCE_CODE_GITHUB_URL}
            target="_blank"
            rel="noopener"
          >
            GitHub
          </a>
          .
        </p>

        <div className="mb-4 flex justify-center px-4">
          <a
            href="https://launchype.com/product/kashan-dev-portfolio?ref=badge-launchype"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="https://launchype.com/api/badge/kashan-dev-portfolio?theme=dark"
              alt="Kashan Dev Portfolio on LauncHype"
              width={144}
              height={50}
              loading="lazy"
              decoding="async"
              style={{
                display: "inline-block",
                border: 0,
                width: "100%",
                maxWidth: 144,
                height: "auto",
                maxHeight: 50,
              }}
            />
          </a>
        </div>

        <div className="screen-line-before screen-line-after flex w-full before:z-1 after:z-1">
          <div className="mx-auto flex items-center justify-center gap-3 border-x border-edge bg-background px-4">
            <a
              className="flex items-center text-muted-foreground transition-[color] hover:text-foreground"
              href="https://github.com/Kashan-2912"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icons.github className="size-4" />
              <span className="sr-only">GitHub</span>
            </a>

            <Separator />

            <a
              className="flex items-center text-muted-foreground transition-[color] hover:text-foreground"
              href="https://www.linkedin.com/in/itzkashan/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icons.linkedin className="size-4" />
              <span className="sr-only">LinkedIn</span>
            </a>

            <Separator />

            <a
              className="flex items-center text-muted-foreground transition-[color] hover:text-foreground"
              href="https://x.com/itzka_shan"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icons.x className="size-4" />
              <span className="sr-only">X</span>
            </a>

            <Separator />

            <a
              className="flex items-center text-muted-foreground transition-[color] hover:text-foreground"
              href={`${SITE_INFO.url}/rss`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <RssIcon className="size-4" />
              <span className="sr-only">RSS</span>
            </a>
          </div>
        </div>
      </div>
      <div className="pb-[env(safe-area-inset-bottom,0px)]">
        <div className="flex h-2" />
      </div>
    </footer>
  )
}

function Separator({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex h-11 w-px bg-edge", className)} {...props} />
}
