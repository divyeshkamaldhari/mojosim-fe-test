import type { PlanApiItem } from '@/components/destinations/DestinationsDataProvider'
import { API_CONFIG } from '@/config/api.config'
import { PATH_LIST } from '@/constants/pathlist'
import { DESTINATION_PLAN_ID_PARAM } from '@/utils/destinationCountry'
import {
  filterStandardPlans,
  isUnlimitedPlanRow,
  normalizedDataLabelKey,
} from '@/utils/destinationDataMode'
import {
  buildSelectedPlanSlug,
  REGION_URL_PREFIX,
} from '@/utils/destinationSlug'

/** Plans billed on a ~monthly validity window (matches hero “/month” copy). */
export const MONTHLY_GLOBAL_VALIDITY_DAYS = 30

export const YEARLY_GLOBAL_VALIDITY_DAYS = 365

type PlansListResponse = Readonly<{
  data?: PlanApiItem[]
}>

let globalPlansCache: Promise<PlanApiItem[]> | null = null

export const fetchGlobalPlans = (): Promise<PlanApiItem[]> => {
  if (globalPlansCache !== null) {
    return globalPlansCache
  }

  globalPlansCache = (async (): Promise<PlanApiItem[]> => {
    try {
      const params = new URLSearchParams({
        page: '1',
        limit: '100',
        plan_type: 'global',
        region: 'global',
      })
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/plans?${params.toString()}`
      )
      if (!response.ok) {
        return []
      }
      const payload = (await response.json()) as PlansListResponse
      return Array.isArray(payload.data) ? payload.data : []
    } catch {
      return []
    }
  })()

  return globalPlansCache
}

export const isMonthlyGlobalPlan = (plan: PlanApiItem): boolean =>
  plan.plan_type === 'global' &&
  typeof plan.validity_days === 'number' &&
  plan.validity_days === MONTHLY_GLOBAL_VALIDITY_DAYS

export const isYearlyGlobalPlan = (plan: PlanApiItem): boolean =>
  plan.plan_type === 'global' &&
  typeof plan.validity_days === 'number' &&
  plan.validity_days === YEARLY_GLOBAL_VALIDITY_DAYS

export const parsePlanPrice = (
  value: string | number | null | undefined
): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }
  if (typeof value === 'string') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) {
      return parsed
    }
  }
  return null
}

export const findLowestGlobalPlan = (
  plans: readonly PlanApiItem[],
  options?: Readonly<{ monthlyOnly?: boolean }>
): PlanApiItem | null => {
  const monthlyOnly = options?.monthlyOnly !== false
  const candidates = monthlyOnly ? filterStandardPlans(plans) : [...plans]

  let lowestPlan: PlanApiItem | null = null
  let lowestAmount: number | null = null

  for (const plan of candidates) {
    if (plan.plan_type !== 'global') {
      continue
    }
    if (monthlyOnly && !isMonthlyGlobalPlan(plan)) {
      continue
    }
    const amount = parsePlanPrice(plan.price)
    if (amount === null) {
      continue
    }

    if (lowestAmount === null || amount < lowestAmount) {
      lowestPlan = plan
      lowestAmount = amount
    }
  }

  return lowestPlan
}

export const findLowestGlobalPlanPrice = (
  plans: readonly PlanApiItem[],
  options?: Readonly<{ monthlyOnly?: boolean }>
): { amount: number; currency: string } | null => {
  const plan = findLowestGlobalPlan(plans, options)
  if (!plan) {
    return null
  }
  const amount = parsePlanPrice(plan.price)
  if (amount === null) {
    return null
  }
  const currency =
    typeof plan.currency === 'string' && plan.currency.trim().length > 0
      ? plan.currency.trim()
      : 'USD'
  return { amount, currency }
}

export const buildGlobalPlanDestinationHref = (plan: PlanApiItem): string => {
  const base = `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}global`
  const planName = typeof plan.name === 'string' ? plan.name.trim() : ''
  const planSlug = buildSelectedPlanSlug({ planName })
  const params = new URLSearchParams()
  params.set(DESTINATION_PLAN_ID_PARAM, String(plan.id))
  params.set('data', isUnlimitedPlanRow(plan) ? 'unlimited' : 'standard')
  const path = planSlug.length > 0 ? `${base}/${planSlug}` : base
  return `${path}?${params.toString()}`
}

export const GLOBAL_PLAN_DESTINATION_FALLBACK_HREF = `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}global`

export const formatMonthlyStartingPrice = (
  amount: number,
  currency: string
): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)

export const parsePlanCurrency = (value: string | null | undefined): string =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim() : 'USD'

export const calculateYearlySavingsPercent = (
  monthlyPrice: number,
  yearlyPrice: number
): number | null => {
  const annualized = monthlyPrice * 12
  if (annualized <= 0 || yearlyPrice >= annualized) {
    return null
  }
  return Math.round(((annualized - yearlyPrice) / annualized) * 100)
}

export type GlobalPlanTier = 'unlimited' | 'light'

export type GlobalPlanTierOffer = Readonly<{
  monthly: PlanApiItem | null
  yearly: PlanApiItem | null
  savingsPercent: number | null
}>

const pickLowestPricedPlan = (
  candidates: readonly PlanApiItem[]
): PlanApiItem | null => {
  let lowestPlan: PlanApiItem | null = null
  let lowestAmount: number | null = null

  for (const plan of candidates) {
    const amount = parsePlanPrice(plan.price)
    if (amount === null) {
      continue
    }
    if (lowestAmount === null || amount < lowestAmount) {
      lowestPlan = plan
      lowestAmount = amount
    }
  }

  return lowestPlan
}

/** Same allowance key for pairing monthly ↔ yearly (e.g. both 20 GB). */
export const planDataMatchKey = (plan: PlanApiItem): string | null => {
  if (isUnlimitedPlanRow(plan)) {
    return 'unlimited'
  }
  if (typeof plan.data_mb === 'number' && plan.data_mb > 0) {
    return `mb:${Math.trunc(plan.data_mb)}`
  }
  const labelKey = normalizedDataLabelKey(plan.data_label)
  if (labelKey.length > 0) {
    return `label:${labelKey}`
  }
  return null
}

const plansShareDataAllowance = (
  monthly: PlanApiItem,
  yearly: PlanApiItem
): boolean => {
  const monthlyKey = planDataMatchKey(monthly)
  const yearlyKey = planDataMatchKey(yearly)
  return monthlyKey !== null && yearlyKey !== null && monthlyKey === yearlyKey
}

const buildTierOffer = (
  monthly: PlanApiItem | null,
  yearly: PlanApiItem | null
): GlobalPlanTierOffer => {
  if (monthly === null) {
    return { monthly: null, yearly: null, savingsPercent: null }
  }

  const pairedYearly =
    yearly !== null && plansShareDataAllowance(monthly, yearly) ? yearly : null

  const monthlyPrice = parsePlanPrice(monthly.price)
  const yearlyPrice =
    pairedYearly !== null ? parsePlanPrice(pairedYearly.price) : null
  const savingsPercent =
    monthlyPrice !== null && yearlyPrice !== null
      ? calculateYearlySavingsPercent(monthlyPrice, yearlyPrice)
      : null

  return { monthly, yearly: pairedYearly, savingsPercent }
}

const resolveTierOffer = (
  globalPlans: readonly PlanApiItem[],
  isUnlimited: boolean
): GlobalPlanTierOffer => {
  const monthlies = globalPlans.filter(
    plan =>
      isMonthlyGlobalPlan(plan) && isUnlimitedPlanRow(plan) === isUnlimited
  )
  const yearlies = globalPlans.filter(
    plan => isYearlyGlobalPlan(plan) && isUnlimitedPlanRow(plan) === isUnlimited
  )

  let bestPair: Readonly<{ monthly: PlanApiItem; yearly: PlanApiItem }> | null =
    null
  let bestDataMb = -1

  for (const yearly of yearlies) {
    const matchKey = planDataMatchKey(yearly)
    if (matchKey === null) {
      continue
    }

    const matchedMonthlies = monthlies.filter(
      monthly => planDataMatchKey(monthly) === matchKey
    )
    const monthly = pickLowestPricedPlan(matchedMonthlies)
    if (monthly === null) {
      continue
    }

    const dataMb =
      typeof monthly.data_mb === 'number' && monthly.data_mb > 0
        ? Math.trunc(monthly.data_mb)
        : 0
    if (dataMb > bestDataMb) {
      bestDataMb = dataMb
      bestPair = { monthly, yearly }
    }
  }

  if (bestPair !== null) {
    return buildTierOffer(bestPair.monthly, bestPair.yearly)
  }

  const monthly = pickLowestPricedPlan(monthlies)
  if (monthly === null) {
    return { monthly: null, yearly: null, savingsPercent: null }
  }

  return buildTierOffer(monthly, null)
}

export const resolveGlobalPlanTiers = (
  plans: readonly PlanApiItem[]
): Readonly<{ unlimited: GlobalPlanTierOffer; light: GlobalPlanTierOffer }> => {
  const globalPlans = plans.filter(plan => plan.plan_type === 'global')

  return {
    unlimited: resolveTierOffer(globalPlans, true),
    light: resolveTierOffer(globalPlans, false),
  }
}
