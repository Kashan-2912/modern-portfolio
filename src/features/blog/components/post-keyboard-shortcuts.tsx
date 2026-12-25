"use client"

import { useRouter } from "next/navigation"
import { useHotkeys } from "react-hotkeys-hook"

export function PostKeyboardShortcuts({
  basePath,
  previous,
  next,
}: {
  basePath: string
  /** Slug of the neighbouring post. */
  previous: string | null
  next: string | null
}) {
  const router = useRouter()

  const navigate = (slug: string | null) => {
    if (slug) {
      router.push(`${basePath}/${slug}`)
    }
  }

  useHotkeys("ArrowRight", (event) => {
    // A native interaction was prevented on this event, someone else took ownership of it, ignore.
    if (event.defaultPrevented) {
      return
    }

    navigate(next)
  })
  useHotkeys("ArrowLeft", (event) => {
    // A native interaction was prevented on this event, someone else took ownership of it, ignore.
    if (event.defaultPrevented) {
      return
    }

    navigate(previous)
  })

  return null
}
