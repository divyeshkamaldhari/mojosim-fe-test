import { API_CONFIG } from '@/config/api.config'

/**
 * Resolves a potentially relative URL from the backend into a full URL.
 * If the URL is already absolute, it's returned as-is.
 * If it's relative, it's prepended with the API's origin.
 */
export function resolveApiUrl(
  url: string | null | undefined
): string | undefined {
  if (!url) return undefined

  const trimmed = url.trim()
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed
  }

  try {
    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL ||
      API_CONFIG.BASE_URL ||
      'http://localhost:4000/api/v1'
    ).replace(/\/$/, '')

    // Remove /api/v1 or similar from the end to get the origin
    const origin = apiBase.replace(/\/?api\/v[0-9]+$/i, '')

    return trimmed.startsWith('/')
      ? `${origin}${trimmed}`
      : `${origin}/${trimmed}`
  } catch {
    return trimmed
  }
}
