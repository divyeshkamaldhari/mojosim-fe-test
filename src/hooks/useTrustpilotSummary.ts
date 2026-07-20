'use client'

import { useEffect, useState } from 'react'

import { API_CONFIG } from '@/config/api.config'
import {
  formatTrustpilotReviewCount,
  formatTrustpilotScoreDisplay,
  getTrustpilotProfileUrl,
  getTrustpilotRatingLabel,
  resolveTrustpilotSummary,
  type TrustpilotSummary,
} from '@/lib/trustpilot-summary'

export function useTrustpilotSummary(): Readonly<{
  loaded: boolean
  display: TrustpilotSummary
  profileUrl: string
  reviewCountLabel: string
  ratingLabel: string
  scoreLabel: string
}> {
  const [summary, setSummary] = useState<TrustpilotSummary | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false

    const loadSummary = async (): Promise<void> => {
      try {
        const res = await fetch(`${API_CONFIG.BASE_URL}/trustpilot/summary`)
        if (!res.ok) {
          return
        }

        const json = (await res.json()) as {
          data?: TrustpilotSummary | null
        }
        if (!cancelled) {
          setSummary(json.data ?? null)
        }
      } catch {
        if (!cancelled) {
          setSummary(null)
        }
      } finally {
        if (!cancelled) {
          setLoaded(true)
        }
      }
    }

    void loadSummary()

    return () => {
      cancelled = true
    }
  }, [])

  const display = resolveTrustpilotSummary(summary)

  return {
    loaded,
    display,
    profileUrl: getTrustpilotProfileUrl(display),
    reviewCountLabel: formatTrustpilotReviewCount(display.totalReviews),
    ratingLabel: getTrustpilotRatingLabel(display.stars),
    scoreLabel: formatTrustpilotScoreDisplay(display.stars),
  }
}
