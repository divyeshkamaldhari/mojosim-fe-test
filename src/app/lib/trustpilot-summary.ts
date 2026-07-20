export type TrustpilotSummary = {
  businessUnitId: string
  displayName: string
  trustScore: number
  stars: number
  totalReviews: number
  profileUrl: string
}

export const TRUSTPILOT_SUMMARY_FALLBACK: TrustpilotSummary = {
  businessUnitId: '',
  displayName: '',
  trustScore: 4.5,
  stars: 4.5,
  totalReviews: 0,
  profileUrl: '',
}

type TrustpilotSummaryResponse = {
  success?: boolean
  data?: TrustpilotSummary | null
}

export function resolveTrustpilotSummary(
  summary: TrustpilotSummary | null | undefined
): TrustpilotSummary {
  return summary ?? TRUSTPILOT_SUMMARY_FALLBACK
}

export function formatTrustpilotReviewCount(totalReviews: number): string {
  if (totalReviews <= 0) {
    return '00'
  }

  return `${totalReviews.toLocaleString('en-US')}+`
}

export function getTrustpilotRatingLabel(stars: number): string {
  if (stars <= 0) return '0'
  if (stars >= 4.5) return 'Excellent'
  if (stars >= 4) return 'Great'
  if (stars >= 3) return 'Average'
  if (stars >= 2) return 'Poor'
  return 'Bad'
}

export function getTrustpilotProfileUrl(
  summary: Pick<TrustpilotSummary, 'profileUrl'>
): string {
  const fromSummary = summary.profileUrl?.trim()
  if (fromSummary) {
    return fromSummary
  }
  const fromEnv = process.env.NEXT_PUBLIC_TRUSTPILOT_URL?.trim()
  if (fromEnv) {
    return fromEnv
  }
  return 'https://www.trustpilot.com/review/mojosim.com'
}

export function formatTrustpilotScoreDisplay(stars: number): string {
  if (stars <= 0) {
    return '0.0'
  }
  return stars.toFixed(1)
}

export const TRUSTPILOT_RATING_SX = {
  '& .MuiRating-iconFilled': { color: '#00B67A' },
  '& .MuiRating-iconEmpty': { color: '#D1D5DB' },
} as const

export async function fetchTrustpilotSummary(): Promise<TrustpilotSummary | null> {
  const base = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'
  ).replace(/\/$/, '')
  const url = `${base}/trustpilot/summary`

  try {
    const res = await fetch(url, { next: { revalidate: 3600 } })
    if (!res.ok) {
      return null
    }

    const json = (await res.json()) as TrustpilotSummaryResponse
    return json.data ?? null
  } catch {
    return null
  }
}
