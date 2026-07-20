export async function getPublishedContentBlock<T>(
  key: string,
  locale: string
): Promise<T | null> {
  const base = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'
  ).replace(/\/$/, '')
  const url = `${base}/content/${encodeURIComponent(key)}?locale=${encodeURIComponent(locale)}`

  try {
    const res = await fetch(url, { cache: 'no-store' })

    if (!res.ok) {
      return null
    }

    const json: unknown = await res.json()
    const data =
      json && typeof json === 'object'
        ? (json as { data?: { value?: unknown } }).data
        : undefined
    const value = data?.value

    if (value === undefined || value === null) {
      return null
    }

    return value as T
  } catch {
    return null
  }
}

export type AboutJourneyTimelineCms = {
  heading: string
  intro: string
  items: { year: string; title: string; description: string }[]
}

/** Resolves API-hosted asset paths for `<video poster>` / `src` in the browser. */
export function resolveContentMediaUrl(url: string): string {
  const t = url.trim()

  if (!t) return ''

  if (/^https?:\/\//i.test(t)) {
    return t
  }

  const apiBase = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'
  ).replace(/\/$/, '')
  const origin = apiBase.replace(/\/?api\/v1$/i, '')

  return t.startsWith('/') ? `${origin}${t}` : `${origin}/${t}`
}
