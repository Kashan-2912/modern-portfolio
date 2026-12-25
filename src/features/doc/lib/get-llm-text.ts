import { format } from "date-fns"
import { remark } from "remark"
import remarkGfm from "remark-gfm"
import remarkMdx from "remark-mdx"

import { type AffiliateEntry, AFFILIATES } from "@/config/affiliates"
import { SITE_INFO } from "@/config/site"
import type { Doc } from "@/features/doc/types/document"
import { toAbsoluteUrl } from "@/utils/url"

import { getAffiliateDisclosure } from "./affiliate-disclosure"

/** The parts of a Markdown syntax tree node that this file reads or writes. */
type AnyNode = {
  type: string
  children?: AnyNode[]
  name?: string | null
  attributes?: { type: string; name?: string; value?: unknown }[]
  value?: string
  url?: string
  alt?: string
  depth?: number
  ordered?: boolean
  spread?: boolean
}

const parser = remark().use(remarkMdx).use(remarkGfm)
const serializer = remark().use(remarkGfm)

const text = (value: string): AnyNode => ({ type: "text", value })
const paragraph = (children: AnyNode[]): AnyNode => ({
  type: "paragraph",
  children,
})
const strong = (value: string): AnyNode => ({
  type: "strong",
  children: [text(value)],
})
const link = (url: string, children: AnyNode[]): AnyNode => ({
  type: "link",
  url: url.startsWith("/") ? toAbsoluteUrl(url, SITE_INFO.url) : url,
  children,
})

function getAttribute(node: AnyNode, name: string): string | undefined {
  for (const attribute of node.attributes ?? []) {
    if (attribute.type === "mdxJsxAttribute" && attribute.name === name) {
      return typeof attribute.value === "string" ? attribute.value : undefined
    }
  }
}

function getAffiliate(node: AnyNode): AffiliateEntry | undefined {
  const id = getAttribute(node, "id")
  return id ? (AFFILIATES as Record<string, AffiliateEntry>)[id] : undefined
}

/** Turns one MDX component into the plain Markdown a reader would expect. */
function convertComponent(
  node: AnyNode,
  children: AnyNode[],
  pageUrl: string
): AnyNode[] {
  const title = getAttribute(node, "title")

  switch (node.name) {
    case "AffiliateLink": {
      const partner = getAffiliate(node)
      const label = children.length ? children : [text(partner?.name ?? "")]
      if (!partner?.url) return label
      const content = [link(partner.url, label), text(" (affiliate link)")]
      return node.type === "mdxJsxFlowElement" ? [paragraph(content)] : content
    }

    case "EditorialResourceBox":
      return [
        paragraph([
          strong(title ?? "Resources"),
          ...(getAttribute(node, "subtitle")
            ? [text(`: ${getAttribute(node, "subtitle")}`)]
            : []),
        ]),
        {
          type: "list",
          ordered: false,
          spread: false,
          children: children.filter((child) => child.type === "listItem"),
        },
      ]

    case "EditorialResourceItem": {
      const partner = getAffiliate(node)
      const href = getAttribute(node, "href") ?? partner?.url
      return [
        {
          type: "listItem",
          spread: false,
          children: [
            paragraph([
              href ? link(href, [text(title ?? href)]) : strong(title ?? ""),
              text(partner ? " (affiliate link)" : ""),
              text(`: ${getAttribute(node, "note") ?? ""}`),
            ]),
          ],
        },
      ]
    }

    case "Callout":
      return [
        {
          type: "blockquote",
          children: [
            ...(title ? [paragraph([strong(title)])] : []),
            ...(node.type === "mdxJsxTextElement"
              ? [paragraph(children)]
              : children),
          ],
        },
      ]

    case "FramedImage": {
      const src = getAttribute(node, "src")
      if (!src) return []
      const caption = getAttribute(node, "caption")
      return [
        paragraph([
          {
            type: "image",
            url: toAbsoluteUrl(src, SITE_INFO.url),
            alt: getAttribute(node, "alt"),
          },
        ]),
        ...(caption ? [paragraph([text(caption)])] : []),
      ]
    }

    case "FreeTierCalculator":
      return [
        paragraph([
          text("Use the "),
          link(pageUrl, [text("interactive calculator on the page")]),
          text(" to check your own numbers."),
        ]),
      ]

    case "Step":
      return [{ type: "heading", depth: 3, children }]

    case "NewsletterCallout":
      return []

    case "a": {
      const href = getAttribute(node, "href")
      return href ? [link(href, children)] : children
    }

    case "br":
      return [{ type: "break" }]

    default:
      return children
  }
}

function convertNodes(nodes: AnyNode[], pageUrl: string): AnyNode[] {
  return nodes.flatMap((node): AnyNode[] => {
    if (
      node.type === "mdxFlowExpression" ||
      node.type === "mdxTextExpression" ||
      node.type === "mdxjsEsm"
    ) {
      return []
    }

    const children = node.children
      ? convertNodes(node.children, pageUrl)
      : undefined

    if (
      node.type === "mdxJsxFlowElement" ||
      node.type === "mdxJsxTextElement"
    ) {
      return convertComponent(node, children ?? [], pageUrl)
    }

    if (node.type === "link" && node.url?.startsWith("/")) {
      return [link(node.url, children ?? [])]
    }

    return [children ? { ...node, children } : node]
  })
}

export async function getLLMText(doc: Doc) {
  const pageUrl = `${SITE_INFO.url}/blog/${doc.slug}`
  const tree = parser.parse(doc.content)
  const markdown = serializer.stringify({
    type: "root",
    children: convertNodes(tree.children as unknown as AnyNode[], pageUrl),
  } as unknown as typeof tree)
  const disclosure = getAffiliateDisclosure(doc.content)

  return `# ${doc.metadata.title}

${doc.metadata.description}

By ${SITE_INFO.name}. Source: ${pageUrl}
${disclosure ? `\n${disclosure}\n` : ""}
${markdown.trim()}

Last updated on ${format(new Date(doc.metadata.updatedAt), "MMMM d, yyyy")}`
}
