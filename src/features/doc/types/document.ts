export type DocMetadata = {
  title: string
  description: string
  /**
   * Social/OG image URL for the post.
   * Use an absolute URL or a path under /public. Recommended size: 1200x630.
   */
  image?: string
  /**
   * Accessible alt text for the post cover image.
   */
  imageAlt?: string
  /**
   * Optional editorial caption rendered beneath the post cover image.
   */
  imageCaption?: string
  /**
   * Category identifier/slug used for filtering (see getDocsByCategory).
   */
  category?: string
  /**
   * Flag to show a "New" badge/highlight in the UI.
   */
  new?: boolean
  /**
   * Flag to pin the post to the top of the list.
   */
  pinned?: boolean
  /**
   * Post creation date as an ISO date string (e.g. YYYY-MM-DD). Used for sorting.
   */
  createdAt: string
  /**
   * Last updated date as an ISO date string (e.g. YYYY-MM-DD).
   */
  updatedAt: string
}

export type Doc = {
  /** Parsed frontmatter metadata from the MDX file. */
  metadata: DocMetadata
  /** Slug derived from the MDX filename (without extension). */
  slug: string
  /** MDX content body without frontmatter. */
  content: string
}

/** A post without its body. Use this for lists so pages stay small. */
export type PostPreview = Omit<Doc, "content">

/**
 * Minimal doc data for client components that don't need the full content.
 * Reduces serialization overhead and bundle size.
 */
export type DocPreview = {
  slug: string
  title: string
  category?: string
}
