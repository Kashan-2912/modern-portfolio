import type { Activity } from "@/components/kibo-ui/contribution-graph"
import { GITHUB_USERNAME } from "@/config/site"

type GitHubContributionsResponse = {
  contributions?: Activity[]
}

export async function getGitHubContributions(): Promise<Activity[]> {
  const apiUrl = process.env.GITHUB_CONTRIBUTIONS_API_URL
  if (!apiUrl) {
    return []
  }

  try {
    const res = await fetch(`${apiUrl}/v4/${GITHUB_USERNAME}?y=last`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
    })

    if (!res.ok) {
      return []
    }

    const data = (await res.json()) as GitHubContributionsResponse
    return Array.isArray(data?.contributions) ? data.contributions : []
  } catch {
    return []
  }
}
