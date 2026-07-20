'use client'

import { useEffect, useMemo, useState } from 'react'

import { API_CONFIG } from '@/config/api.config'
import type { PlanApiItem } from '@/components/destinations/DestinationsDataProvider'
import type { CartPlanType } from '@/types/cart'
import { isUnlimitedPlanRow } from '@/utils/destinationDataMode'
import {
  buildSuggestedPlansFetchParams,
  parseSuggestedPlanPrice,
  pickSuggestedPlans,
  resolveSuggestedPlanScope,
} from '@/utils/suggestedPlans'

export type SuggestedPlan = Readonly<{
  id: number
  plan_name: string
  plan_type: 'local' | 'regional' | 'global'
  flag_url: string | null
  data_mb: number
  data_label: string | null
  validity_days: number
  selling_price: string
  currency: string
}>

export type SuggestedPlansCartItem = Readonly<{
  plan_id: number
  plan_type: CartPlanType
  region_name: string | null
  unit_price: string
  data_label: string | null
  data_mb: number
  destinations: ReadonlyArray<{ country_code: string }>
}>

type PlansResponse = Readonly<{
  data?: PlanApiItem[]
}>

function mapPlanItem(plan: PlanApiItem): SuggestedPlan | null {
  if (
    typeof plan.id !== 'number' ||
    !Number.isInteger(plan.id) ||
    plan.id <= 0
  ) {
    return null
  }
  const name = plan.name?.trim()
  if (!name) return null

  const priceRaw = plan.price
  const selling_price =
    typeof priceRaw === 'number'
      ? priceRaw.toFixed(2)
      : typeof priceRaw === 'string'
        ? priceRaw
        : null
  if (!selling_price) return null

  const planTypeRaw = plan.plan_type?.trim().toLowerCase()
  const plan_type =
    planTypeRaw === 'regional' || planTypeRaw === 'global'
      ? planTypeRaw
      : 'local'

  return {
    id: plan.id,
    plan_name: name,
    plan_type,
    flag_url: plan.flag_url?.trim() || null,
    data_mb: typeof plan.data_mb === 'number' ? plan.data_mb : 0,
    data_label:
      typeof plan.data_label === 'string' ? plan.data_label.trim() : null,
    validity_days:
      typeof plan.validity_days === 'number' ? plan.validity_days : 0,
    selling_price,
    currency: plan.currency?.trim() || 'USD',
  }
}

async function fetchPlans(params: URLSearchParams): Promise<SuggestedPlan[]> {
  const res = await fetch(`${API_CONFIG.BASE_URL}/plans?${params.toString()}`)
  if (!res.ok) return []
  const payload = (await res.json()) as PlansResponse
  const rows = Array.isArray(payload.data) ? payload.data : []
  return rows
    .map(mapPlanItem)
    .filter((row): row is SuggestedPlan => row !== null)
}

async function loadSuggestedPlans(
  cartItem: SuggestedPlansCartItem | null,
  excludePlanIds: readonly number[],
  limit: number
): Promise<SuggestedPlan[]> {
  if (!cartItem) return []

  const scope = resolveSuggestedPlanScope(cartItem)
  if (!scope) return []

  const params = buildSuggestedPlansFetchParams(scope)
  const pool = await fetchPlans(params)
  if (pool.length === 0) return []

  const selectedPrice = parseSuggestedPlanPrice(cartItem.unit_price)
  const preferUnlimited = isUnlimitedPlanRow(cartItem)

  return pickSuggestedPlans(pool, {
    selectedPrice,
    preferUnlimited,
    excludePlanIds,
    limit,
  })
}

export function useSuggestedPlans(
  options: Readonly<{
    cartItem: SuggestedPlansCartItem | null
    excludePlanIds?: readonly number[]
    limit?: number
  }>
): Readonly<{
  plans: SuggestedPlan[]
  isLoading: boolean
}> {
  const cartItem = options.cartItem
  const limit = options.limit ?? 2
  const excludePlanIds = useMemo(
    () => options.excludePlanIds ?? [],
    [options.excludePlanIds]
  )
  const [plans, setPlans] = useState<SuggestedPlan[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!cartItem) {
      setPlans([])
      setIsLoading(false)
      return
    }

    const controller = new AbortController()
    setIsLoading(true)
    ;(async () => {
      try {
        const next = await loadSuggestedPlans(cartItem, excludePlanIds, limit)
        if (!controller.signal.aborted) {
          setPlans(next)
        }
      } catch {
        if (!controller.signal.aborted) {
          setPlans([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    })()

    return () => controller.abort()
  }, [cartItem, excludePlanIds, limit])

  return { plans, isLoading }
}
