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
  | "scraping"
  | "seo"
  | "education"
  | "newsletter"
  | "video"

export interface AffiliateEntry {
  name: string
  url: string | null
  network: AffiliateNetwork
  category: AffiliateCategory
  isAffiliate: boolean
}

export const AFFILIATES = {
  mailcheap: {
    name: "MailCheap",
    url: "https://mailcheap.ai/?via=kashan",
    network: "direct",
    category: "newsletter",
    isAffiliate: true,
  },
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
  // smartproxy.ai is not Decodo. Decodo is the new name of smartproxy.com, and
  // it lists only decodo.com and decodo.cn as its own domains.
  smartproxy: {
    name: "SmartProxy",
    url: "https://www.smartproxy.ai/register/?invitation_code=RYGQ8S",
    network: "direct",
    category: "proxies",
    isAffiliate: true,
  },
  oxylabs: {
    name: "Oxylabs",
    url: "https://oxylabs.go2cloud.org/SH7r",
    network: "direct",
    category: "proxies",
    isAffiliate: true,
  },
  oxylabsResidential: {
    name: "Oxylabs Residential Proxies",
    url: "https://oxylabs.go2cloud.org/SH7s",
    network: "direct",
    category: "proxies",
    isAffiliate: true,
  },
  oxylabsScraperApi: {
    name: "Oxylabs Web Scraper API",
    url: "https://oxylabs.go2cloud.org/SH7v",
    network: "direct",
    category: "proxies",
    isAffiliate: true,
  },
  apify: {
    name: "Apify",
    url: "https://www.apify.com?fpr=lhqc7t",
    network: "direct",
    category: "scraping",
    isAffiliate: true,
  },
  apifyPricing: {
    name: "Apify Pricing",
    url: "https://apify.com/pricing?fpr=lhqc7t",
    network: "direct",
    category: "scraping",
    isAffiliate: true,
  },
  apifySignup: {
    name: "Apify Free Plan",
    url: "https://console.apify.com/sign-up?fpr=lhqc7t",
    network: "direct",
    category: "scraping",
    isAffiliate: true,
  },
  apifyStore: {
    name: "Apify Store",
    url: "https://apify.com/store?fpr=lhqc7t",
    network: "direct",
    category: "scraping",
    isAffiliate: true,
  },
  apifyMcp: {
    name: "Apify MCP Server",
    url: "https://mcp.apify.com/?fpr=lhqc7t",
    network: "direct",
    category: "scraping",
    isAffiliate: true,
  },
  apifyAiData: {
    name: "Apify for AI Data",
    url: "https://apify.com/use-cases/data-for-generative-ai?fpr=lhqc7t",
    network: "direct",
    category: "scraping",
    isAffiliate: true,
  },
  apifyLeads: {
    name: "Apify for Lead Generation",
    url: "https://apify.com/use-cases/lead-generation?fpr=lhqc7t",
    network: "direct",
    category: "scraping",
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
  udemy: {
    name: "Udemy",
    url: "https://trk.udemy.com/aN0YNq",
    network: "impact",
    category: "education",
    isAffiliate: true,
  },
  educative: {
    name: "Educative",
    url: "https://www.educative.io/unlimited?aff=KNOm",
    network: "direct",
    category: "education",
    isAffiliate: true,
  },
  educativeSystemDesign: {
    name: "Educative: Grokking System Design",
    url: "https://www.educative.io/courses/grokking-the-system-design-interview?aff=KNOm",
    network: "direct",
    category: "education",
    isAffiliate: true,
  },
  educativeLowLevelDesign: {
    name: "Educative: Grokking Low Level Design",
    url: "https://www.educative.io/courses/grokking-the-low-level-design-interview-using-ood-principles?aff=KNOm",
    network: "direct",
    category: "education",
    isAffiliate: true,
  },
  educativeMlSystemDesign: {
    name: "Educative: ML System Design",
    url: "https://www.educative.io/courses/machine-learning-system-design?aff=KNOm",
    network: "direct",
    category: "education",
    isAffiliate: true,
  },
  educativeStudent: {
    name: "Educative for Students",
    url: "https://www.educative.io/student?aff=KNOm",
    network: "direct",
    category: "education",
    isAffiliate: true,
  },
  educativeGithubStudents: {
    name: "Educative via GitHub Students (Free 6 Mo)",
    url: "https://www.educative.io/github-students?aff=KNOm",
    network: "direct",
    category: "education",
    isAffiliate: true,
  },
  semrush: {
    name: "Semrush",
    url: "https://semrush.sjv.io/c/8463971/1015267/13053",
    network: "impact",
    category: "seo",
    isAffiliate: true,
  },
  async: {
    name: "Async (AI Video & Podcast Studio)",
    url: "https://async.com/?ref=nmvhntn",
    network: "direct",
    category: "video",
    isAffiliate: true,
  },
  asyncPricing: {
    name: "Async Pricing & Plans",
    url: "https://async.com/pricing?ref=nmvhntn",
    network: "direct",
    category: "video",
    isAffiliate: true,
  },
} as const satisfies Record<string, AffiliateEntry>

export type AffiliateKey = keyof typeof AFFILIATES

export const NEWSLETTER = {
  name: "The Art of Visibility",
  url: "https://itzkashan.substack.com/",
  tagline:
    "Great products die in silence. Get weekly SEO, AEO, and distribution playbooks that get your work found, noticed, and chosen without chasing hype.",
} as const

export const CALENDLY = {
  url: "https://calendly.com/mkashan2912/20x-your-output-with-1x-team",
  label: "Book a 30-min architecture call",
} as const
