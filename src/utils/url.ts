export function urlToName(url: string) {
  return url.replace(/(^\w+:|^)\/\//, "")
}

export function toAbsoluteUrl(url: string, baseUrl: string): string {
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url
  }
  const normalizedBase = baseUrl.replace(/\/+$/, "")
  const normalizedPath = url.startsWith("/") ? url : `/${url}`
  return `${normalizedBase}${normalizedPath}`
}

export function addQueryParams(
  urlString: string,
  query: Record<string, string>
): string {
  try {
    const url = new URL(urlString)

    for (const [key, value] of Object.entries(query)) {
      url.searchParams.set(key, value)
    }

    return url.toString()
  } catch {
    return urlString
  }
}
