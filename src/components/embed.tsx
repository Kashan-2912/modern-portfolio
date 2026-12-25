import Image from "next/image"

import { cn } from "@/lib/utils"

import { ImageZoom } from "./kibo-ui/image-zoom"

export function YouTubeEmbed({
  videoId,
  title,
}: {
  videoId: string
  title: string
}) {
  return (
    <div className="relative my-[1.25em]">
      <iframe
        className="aspect-video w-full rounded-xl"
        src={`https://www.youtube.com/embed/${videoId}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />

      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-black/10 ring-inset dark:ring-white/10" />
    </div>
  )
}

export function IframeEmbed({
  className,
  ...props
}: React.ComponentProps<"iframe">) {
  return (
    <div className="relative my-[1.25em]">
      <iframe
        className={cn("aspect-video w-full rounded-xl", className)}
        {...props}
      />

      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-black/10 ring-inset dark:ring-white/10" />
    </div>
  )
}

export function FramedImage({
  canZoom = true,
  caption,
  ...props
}: React.ComponentProps<"img"> & {
  canZoom?: boolean
  caption?: string
}) {
  const { src, alt = "", width, height, ...rest } = props
  // Files in /public with a known size are resized and compressed by Next.js.
  const image =
    typeof src === "string" && src.startsWith("/") && width && height ? (
      <Image
        {...rest}
        src={src}
        alt={alt}
        width={Number(width)}
        height={Number(height)}
        sizes="(min-width: 768px) 736px, 100vw"
      />
    ) : (
      <img {...props} alt={alt} />
    )

  return (
    <figure className="my-[1.25em]">
      <div className="relative overflow-hidden rounded-xl [&_img]:my-0 [&_img]:rounded-xl">
        {canZoom ? <ImageZoom>{image}</ImageZoom> : image}

        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-black/10 ring-inset dark:ring-white/10" />
      </div>

      {caption && (
        <figcaption className="mt-2 text-center font-mono text-xs leading-relaxed text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
