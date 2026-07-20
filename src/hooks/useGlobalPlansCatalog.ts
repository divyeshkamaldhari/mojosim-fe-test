'use client'

import { useEffect, useState } from 'react'

import type { PlanApiItem } from '@/components/destinations/DestinationsDataProvider'
import type { GlobalPlanTierOffer } from '@/utils/global-plan-pricing'
import {
  fetchGlobalPlans,
  resolveGlobalPlanTiers,
} from '@/utils/global-plan-pricing'
import {
  buildPlanComparisonRows,
  buildShortPackageBullets,
  fetchPlanPackageDetails,
  fetchPlanPackageDetailsForPlans,
  type PlanComparisonRow,
  type PlanPackageDetailsData,
} from '@/utils/plan-package-details'

const EMPTY_TIER: GlobalPlanTierOffer = {
  monthly: null,
  yearly: null,
  savingsPercent: null,
}

export const useGlobalPlansCatalog = (): Readonly<{
  unlimited: GlobalPlanTierOffer
  light: GlobalPlanTierOffer
  hasAnyTier: boolean
  hasBothTiers: boolean
  isLoading: boolean
}> => {
  const [unlimited, setUnlimited] = useState<GlobalPlanTierOffer>(EMPTY_TIER)
  const [light, setLight] = useState<GlobalPlanTierOffer>(EMPTY_TIER)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const load = async (): Promise<void> => {
      try {
        const plans = await fetchGlobalPlans()
        if (cancelled) {
          return
        }
        const tiers = resolveGlobalPlanTiers(plans)
        setUnlimited(tiers.unlimited)
        setLight(tiers.light)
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

  const hasAnyTier = unlimited.monthly !== null || light.monthly !== null
  const hasBothTiers = unlimited.monthly !== null && light.monthly !== null

  return { unlimited, light, hasAnyTier, hasBothTiers, isLoading }
}

export const useGlobalPlanComparisonRows = (
  unlimitedPlan: PlanApiItem | null,
  lightPlan: PlanApiItem | null
): Readonly<{ rows: readonly PlanComparisonRow[]; isLoading: boolean }> => {
  const [rows, setRows] = useState<readonly PlanComparisonRow[]>([])
  const [isLoading, setIsLoading] = useState(
    unlimitedPlan !== null && lightPlan !== null
  )

  useEffect(() => {
    if (unlimitedPlan === null || lightPlan === null) {
      setRows([])
      setIsLoading(false)
      return
    }

    let cancelled = false
    setIsLoading(true)

    void (async () => {
      const detailsMap = await fetchPlanPackageDetailsForPlans([
        unlimitedPlan,
        lightPlan,
      ])
      if (cancelled) {
        return
      }

      const unlimitedId =
        typeof unlimitedPlan.id === 'number' ? unlimitedPlan.id : null
      const lightId = typeof lightPlan.id === 'number' ? lightPlan.id : null

      const unlimitedDetails: PlanPackageDetailsData | null =
        unlimitedId !== null ? (detailsMap.get(unlimitedId) ?? null) : null
      const lightDetails: PlanPackageDetailsData | null =
        lightId !== null ? (detailsMap.get(lightId) ?? null) : null

      setRows(
        buildPlanComparisonRows(
          unlimitedPlan,
          lightPlan,
          unlimitedDetails,
          lightDetails
        )
      )
      setIsLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [unlimitedPlan, lightPlan])

  return { rows, isLoading }
}

export const usePlanPackageDetailBullets = (
  planId: number | null | undefined,
  fallbackBullets: readonly string[]
): Readonly<{ bullets: readonly string[]; isLoading: boolean }> => {
  const [bullets, setBullets] = useState<readonly string[]>(fallbackBullets)
  const [isLoading, setIsLoading] = useState(
    typeof planId === 'number' && planId > 0
  )

  useEffect(() => {
    if (typeof planId !== 'number' || planId <= 0) {
      setBullets(fallbackBullets)
      setIsLoading(false)
      return
    }

    let cancelled = false
    setIsLoading(true)

    void (async () => {
      const details = await fetchPlanPackageDetails(planId)
      if (cancelled) {
        return
      }

      const fromApi = buildShortPackageBullets(details)
      setBullets(fromApi.length > 0 ? fromApi : fallbackBullets)
      setIsLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [planId, fallbackBullets])

  return { bullets, isLoading }
}
