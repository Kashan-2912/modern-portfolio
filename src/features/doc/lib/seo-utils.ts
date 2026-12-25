import type { FAQPage, WithContext } from "schema-dts"

export function getWordCount(content: string): number {
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`[\]()]/g, " ")
    .trim()
  if (!plain) return 0
  return plain.split(/\s+/).length
}

export function getReadingTimeMinutes(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / 220))
}

export function stripMarkdownFormatting(text: string): string {
  // Odd segments are inline code: keep them exactly as written.
  return text
    .split(/`([^`]+)`/)
    .map((segment, index) =>
      index % 2 === 1
        ? segment
        : segment
            .replace(/<\/?[A-Za-z][^>]*>/g, "")
            .replace(/\*\*|__|~~/g, "")
            .replace(/(^|[^\w*])[*_](\S(?:[^*_]*\S)?)[*_](?![\w*])/g, "$1$2")
            .replace(/\\([\\$*_{}[\]()<>#~|])/g, "$1")
    )
    .join("`")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

export function extractFaqsFromMdx(
  content: string
): Array<{ question: string; answer: string }> {
  const faqHeadingMatch = /^##\s+Frequently Asked Questions.*$/im.exec(content)
  if (!faqHeadingMatch) return []

  const afterFaqHeading = content.slice(
    faqHeadingMatch.index + faqHeadingMatch[0].length
  )
  // Stop at the next H2 heading if there is one (e.g. ## Final Thoughts)
  const nextH2Match = /^##\s+/m.exec(afterFaqHeading)
  const faqSection = nextH2Match
    ? afterFaqHeading.slice(0, nextH2Match.index)
    : afterFaqHeading

  const questionRegex = /^###\s+(.+)$/gm
  const matches = [...faqSection.matchAll(questionRegex)]
  const faqs: Array<{ question: string; answer: string }> = []

  for (let i = 0; i < matches.length; i++) {
    const current = matches[i]
    const next = matches[i + 1]
    const question = stripMarkdownFormatting(current[1])
    const rawBlock = faqSection
      .slice(
        (current.index ?? 0) + current[0].length,
        next ? next.index : faqSection.length
      )
      // Promo cards sit after the last answer and are not part of it.
      .replace(/<EditorialResourceBox[\s\S]*?<\/EditorialResourceBox>/g, "")
      .replace(/<[A-Z]\w*(?:[^>"']|"[^"]*"|'[^']*')*\/>/g, "")
    const answerLines = rawBlock
      .split(/\r?\n/)
      .filter((line) => {
        const trimmed = line.trim()
        return (
          trimmed !== "---" &&
          !trimmed.startsWith("*Enjoyed") &&
          !trimmed.startsWith("*Building") &&
          !trimmed.startsWith("*Have you")
        )
      })
      .join(" ")
    const answer = stripMarkdownFormatting(answerLines)
    if (question && answer) {
      faqs.push({ question, answer })
    }
  }

  return faqs
}

export function getFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>
): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  }
}
