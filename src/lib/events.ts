import posthog from "posthog-js"
import { z } from "zod"

const eventSchema = z.object({
  name: z.enum([
    "copy_npm_command",
    "copy_code_block",
    "copy_block_code",
    "copy_email",
    "copy_phone_number",
    "play_name_pronunciation",
    "open_command_menu",
    "command_menu_search",
    "command_menu_action",
    "blog_search",
    "affiliate_click",
    "service_cta_click",
    "newsletter_click",
    "calculator_interact",
    "sponsor_click",
  ]),
  // declare type AllowedPropertyValues = string | number | boolean | null
  properties: z
    .record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean(), z.null()])
    )
    .optional(),
})

export type Event = z.infer<typeof eventSchema>

export function trackEvent(input: Event) {
  const event = eventSchema.parse(input)
  if (event && typeof window !== "undefined") {
    posthog.capture(event.name, event.properties)

    // GA4 follows the visitor's consent choice through gtag consent mode.
    const { gtag } = window as typeof window & {
      gtag?: (...args: unknown[]) => void
    }
    gtag?.("event", event.name, event.properties ?? {})
  }
}
