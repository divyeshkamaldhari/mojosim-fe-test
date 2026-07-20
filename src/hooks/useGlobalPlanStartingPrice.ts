'use client'

import { useEffect, useState } from 'react'

import {
  buildGlobalPlanDestinationHref,
  fetchGlobalPlans,
  findLowestGlobalPlan,
  formatMonthlyStartingPrice,
  GLOBAL_PLAN_DESTINATION_FALLBACK_HREF,
  parsePlanCurrency,
  parsePlanPrice,
} from '@/utils/global-plan-pricing'

export const useGlobalPlanStartingPrice = (): Readonly<{
  startingPriceLabel: string | null
  ctaHref: string
  isLoading: boolean
}> => {
  const [startingPriceLabel, setStartingPriceLabel] = useState<string | null>(
    null
  )
  const [ctaHref, setCtaHref] = useState<string>(
    GLOBAL_PLAN_DESTINATION_FALLBACK_HREF
  )
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const load = async (): Promise<void> => {
      try {
        const plans = await fetchGlobalPlans()
        const lowestPlan = findLowestGlobalPlan(plans, { monthlyOnly: true })
        if (!cancelled && lowestPlan !== null) {
          setCtaHref(buildGlobalPlanDestinationHref(lowestPlan))
          const amount = parsePlanPrice(lowestPlan.price)
          const currency = parsePlanCurrency(lowestPlan.currency)
          if (amount !== null) {
            setStartingPriceLabel(formatMonthlyStartingPrice(amount, currency))
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [])

  return { startingPriceLabel, ctaHref, isLoading }
}
