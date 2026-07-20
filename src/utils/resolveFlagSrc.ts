import { API_CONFIG } from '@/config/api.config'

export function resolveFlagSrc(url: string): string {
  const trimmed = url.trim()
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  try {
    const api = new URL(API_CONFIG.BASE_URL)
    return new URL(trimmed, `${api.origin}/`).toString()
  } catch {
    return trimmed
  }
}
