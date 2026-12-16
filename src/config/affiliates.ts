export type AffiliateNetwork =
  | "amazon"
  | "direct"
  | "referral"
  | "impact"
  | "partnerstack"
  | "other"

export type AffiliateCategory =
  | "hardware"
  | "proxies"
  | "hosting"
  | "book"
  | "automation"
  | "analytics"
  | "seo"
  | "education"
  | "study"
  | "support"

export interface AffiliateEntry {
  name: string
  url: string | null
  network: AffiliateNetwork
  category: AffiliateCategory
  isAffiliate: boolean
}

export const AFFILIATES = {
  rayBanMeta: {
    name: "Ray-Ban Meta Smart Glasses",
    url: "https://link.amazon/B0fL2wgoU",
    network: "amazon",
    category: "hardware",
    isAffiliate: true,
  },
  xrealArGlasses: {
    name: "XREAL AR Glasses",
    url: "https://link.amazon/B0ay88VHg",
    network: "amazon",
    category: "hardware",
    isAffiliate: true,
  },
  iproyal: {
    name: "IPRoyal",
    url: "https://iproyal.com/?r=1672593",
    network: "direct",
    category: "proxies",
    isAffiliate: true,
  },
  smartproxy: {
    name: "Smartproxy (Decodo)",
    url: "https://www.smartproxy.ai/register/?invitation_code=RYGQ8S",
    network: "direct",
    category: "proxies",
    isAffiliate: true,
  },
  railway: {
    name: "Railway",
    url: "https://railway.com?referralCode=CPccCm",
    network: "referral",
    category: "hosting",
    isAffiliate: true,
  },
  bookDdia: {
    name: "Designing Data-Intensive Applications",
    url: "https://link.amazon/B0j1WllfJ",
    network: "amazon",
    category: "book",
    isAffiliate: true,
  },
  bookGameEngine: {
    name: "Game Engine Architecture",
    url: "https://link.amazon/B08okexki",
    network: "amazon",
    category: "book",
    isAffiliate: true,
  },
  // TBD partner slots — populate url once approved
  apify: {
    name: "Apify",
    url: null,
    network: "direct",
    category: "automation",
    isAffiliate: true,
  },
  aiStudyApp: {
    name: "AI Study & Math Companion",
    url: null,
    network: "impact",
    category: "study",
    isAffiliate: true,
  },
  semrush: {
    name: "Semrush",
    url: null,
    network: "impact",
    category: "seo",
    isAffiliate: true,
  },
  n8nCloud: {
    name: "n8n Cloud",
    url: null,
    network: "partnerstack",
    category: "automation",
    isAffiliate: true,
  },
  dataFast: {
    name: "DataFast",
    url: null,
    network: "direct",
    category: "analytics",
    isAffiliate: true,
  },
  educative: {
    name: "Educative",
    url: null,
    network: "impact",
    category: "education",
    isAffiliate: true,
  },
  buyMeACoffee: {
    name: "Buy Me a Coffee",
    url: null,
    network: "other",
    category: "support",
    isAffiliate: false,
  },
} as const satisfies Record<string, AffiliateEntry>

export type AffiliateKey = keyof typeof AFFILIATES

export const NEWSLETTER = {
  name: "The Art of Visibility",
  url: "https://itzkashan.substack.com/",
  tagline:
    "Practical notes on AI systems, technical SEO, and Answer Engine Optimization (AEO).",
} as const

export const CALENDLY = {
  url: "https://calendly.com/mkashan2912/20x-your-output-with-1x-team",
  label: "Book a 15-min architecture call",
} as const
