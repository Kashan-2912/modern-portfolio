import { format } from "date-fns"
import Image from "next/image"
import Link from "next/link"

import type { PostPreview } from "@/features/doc/types/document"
import { cn } from "@/lib/utils"

export function PostItem({
  post,
  shouldPreloadImage,
}: {
  post: PostPreview
  shouldPreloadImage?: boolean
}) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        "group flex flex-col gap-2 p-2 transition-[background-color] ease-out hover:bg-accent-muted",
        "max-sm:screen-line-before max-sm:screen-line-after",
        "sm:nth-[2n+1]:screen-line-before sm:nth-[2n+1]:screen-line-after"
      )}
    >
      {post.metadata.image ? (
        <div className="relative select-none [&_img]:aspect-1200/630 [&_img]:rounded-xl [&_img]:object-cover">
          <Image
            src={post.metadata.image}
            alt={post.metadata.imageAlt || post.metadata.title}
            width={1200}
            height={630}
            quality={85}
            sizes="(min-width: 768px) 368px, (min-width: 640px) 50vw, 100vw"
            loading={shouldPreloadImage ? "eager" : "lazy"}
          />

          <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-black/10 ring-inset dark:ring-white/10" />
        </div>
      ) : (
        <div className="relative flex aspect-1200/630 w-full flex-col justify-between overflow-hidden rounded-xl border border-edge bg-muted/30 p-5 select-none">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(315deg,var(--pattern-foreground)_0,var(--pattern-foreground)_1px,transparent_0,transparent_50%)] bg-size-[12px_12px] opacity-35 [--pattern-foreground:var(--color-edge)]"
          />
          <span className="relative z-1 w-fit rounded-md border border-edge bg-background/90 px-2 py-0.5 font-mono text-[11px] font-medium tracking-wide uppercase text-muted-foreground">
            {post.metadata.category || "Article"}
          </span>
          <p className="relative z-1 line-clamp-2 font-sans text-lg leading-snug font-semibold tracking-tight text-foreground">
            {post.metadata.title}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-1 p-2">
        <h3 className="text-lg leading-snug font-medium text-balance">
          {post.metadata.title}
          {post.metadata.new && (
            <span className="ml-2 inline-block size-2 -translate-y-px rounded-full bg-info">
              <span className="sr-only">New</span>
            </span>
          )}
        </h3>

        <dl>
          <dt className="sr-only">Published on</dt>
          <dd className="text-sm text-muted-foreground">
            <time dateTime={new Date(post.metadata.createdAt).toISOString()}>
              {format(new Date(post.metadata.createdAt), "dd.MM.yyyy")}
            </time>
          </dd>
        </dl>
      </div>
    </Link>
  )
}
