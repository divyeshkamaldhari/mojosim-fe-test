import { isUnlimitedPlanRow } from '@/utils/destinationDataMode'

export type SuggestedPlanScope = Readonly<{
  planType: 'local' | 'regional' | 'global'
  countryCode: string | null
  regionName: string | null
}>

type PriceRankablePlan = Readonly<{
  id: number
  selling_price: string
}>

export function parseSuggestedPlanPrice(price: string | number): number {
  const value = typeof price === 'number' ? price : Number.parseFloat(price)
  return Number.isFinite(value) ? value : 0
}

export function resolveSuggestedPlanScope(
  cartItem: Readonly<{
    plan_type: 'local' | 'regional' | 'global'
    region_name: string | null
    destinations: ReadonlyArray<{ country_code: string }>
  }>
): SuggestedPlanScope | null {
  if (cartItem.plan_type === 'local') {
    const countryCode = cartItem.destinations[0]?.country_code?.trim() ?? ''
    if (!countryCode) return null
    return {
      planType: 'local',
      countryCode,
      regionName: null,
    }
  }

  if (cartItem.plan_type === 'regional') {
    const regionName = cartItem.region_name?.trim() ?? ''
    if (!regionName) return null
    return {
      planType: 'regional',
      countryCode: null,
      regionName,
    }
  }

  return {
    planType: 'global',
    countryCode: null,
    regionName: 'global',
  }
}

export function buildSuggestedPlansFetchParams(
  scope: SuggestedPlanScope
): URLSearchParams {
  const params = new URLSearchParams({
    page: '1',
    limit: '100',
    plan_type: scope.planType,
  })

  if (scope.planType === 'local' && scope.countryCode) {
    params.set('country_code', scope.countryCode)
  } else if (scope.regionName) {
    params.set('region', scope.regionName)
  }

  return params
}

function pickByPrice<T extends PriceRankablePlan>(
  plans: readonly T[],
  selectedPrice: number,
  limit: number,
  excludeIds: ReadonlySet<number>
): T[] {
  if (limit <= 0) return []

  const eligible = plans.filter(plan => !excludeIds.has(plan.id))
  if (eligible.length === 0) return []

  const higherPriced = eligible
    .filter(plan => parseSuggestedPlanPrice(plan.selling_price) > selectedPrice)
    .sort(
      (a, b) =>
        parseSuggestedPlanPrice(a.selling_price) -
        parseSuggestedPlanPrice(b.selling_price)
    )

  if (higherPriced.length > 0) {
    return higherPriced.slice(0, limit)
  }

  return [...eligible]
    .sort(
      (a, b) =>
        parseSuggestedPlanPrice(b.selling_price) -
        parseSuggestedPlanPrice(a.selling_price)
    )
    .slice(0, limit)
}

export function pickSuggestedPlans<
  T extends PriceRankablePlan & {
    data_label?: string | null
    data_mb?: number | null
  },
>(
  pool: readonly T[],
  options: Readonly<{
    selectedPrice: number
    preferUnlimited: boolean
    excludePlanIds: readonly number[]
    limit: number
  }>
): T[] {
  const exclude = new Set(options.excludePlanIds)
  const available = pool.filter(plan => !exclude.has(plan.id))

  const sameType = available.filter(
    plan => isUnlimitedPlanRow(plan) === options.preferUnlimited
  )
  const otherType = available.filter(
    plan => isUnlimitedPlanRow(plan) !== options.preferUnlimited
  )

  const picked: T[] = []
  const pickedIds = new Set<number>()

  const takeFrom = (source: readonly T[], count: number): void => {
    const next = pickByPrice(source, options.selectedPrice, count, pickedIds)
    for (const plan of next) {
      picked.push(plan)
      pickedIds.add(plan.id)
    }
  }

  takeFrom(sameType, options.limit)
  if (picked.length < options.limit) {
    takeFrom(otherType, options.limit - picked.length)
  }

  return picked
}
