import { API_CONFIG } from '@/config/api.config'
import type { PlanApiItem } from '@/components/destinations/DestinationsDataProvider'
import type { DestinationDataMode } from '@/utils/destinationDataMode'
import {
  formatPlanDataLabelShort,
  isUnlimitedPlanRow,
} from '@/utils/destinationDataMode'

export type PlanPackagePolicyBlock = Readonly<{
  activation_policy?: string | null
  install_window_days?: number | null
  validity_days?: number | null
  is_roaming?: boolean | null
  rechargeability?: boolean | null
  topup_grace_window_days?: number | null
  note?: string | null
  description?: string | null
}>

export type PlanPackageDetailsData = Readonly<{
  provider_activation_policy?: PlanPackagePolicyBlock | null
  validity_policy?: PlanPackagePolicyBlock | null
  ip_routing?: PlanPackagePolicyBlock | null
  top_up_option?: PlanPackagePolicyBlock | null
  renewals?: PlanPackagePolicyBlock | null
}>

type PackageDetailsResponse = Readonly<{
  success?: boolean
  data?: PlanPackageDetailsData | null
}>

export type PlanComparisonRowKey =
  | 'data_allowance'
  | 'validity'
  | 'activation_window'
  | 'validity_starts'
  | 'top_up'
  | 'ip_routing'

export type PlanComparisonCell = Readonly<{
  text: string
  showUnlimitedIcon?: boolean
  showMeterIcon?: boolean
  check?: boolean
  cancel?: boolean
}>

export type PlanComparisonRow = Readonly<{
  key: PlanComparisonRowKey
  label: string
  unlimited: PlanComparisonCell
  light: PlanComparisonCell
}>

const packageDetailsCache = new Map<
  number,
  Promise<PlanPackageDetailsData | null>
>()

const formatValidityStarts = (
  policy: string | null | undefined
): string | null => {
  const normalized = (policy ?? '').trim().toLowerCase()
  if (normalized === 'first-usage') {
    return 'First connection'
  }
  if (normalized === 'installation') {
    return 'On installation'
  }
  return null
}

const formatActivationWindow = (
  block: PlanPackagePolicyBlock | null | undefined
): string | null => {
  const days = block?.install_window_days
  if (typeof days !== 'number' || days <= 0) {
    return null
  }
  return `${Math.trunc(days)}d to activate`
}

const formatValidityPeriod = (
  block: PlanPackagePolicyBlock | null | undefined
): string | null => {
  const days = block?.validity_days
  if (typeof days !== 'number' || days <= 0) {
    return null
  }
  return `${Math.trunc(days)}d validity`
}

const formatTopUp = (
  block: PlanPackagePolicyBlock | null | undefined
): PlanComparisonCell | null => {
  if (block?.rechargeability === true) {
    const graceDays = block.topup_grace_window_days
    if (typeof graceDays === 'number' && graceDays > 0) {
      return {
        text: `Top-up within ${Math.trunc(graceDays)}d`,
        check: true,
      }
    }
    return { text: 'Top-up available', check: true }
  }
  if (block?.rechargeability === false) {
    return { text: 'Not available', cancel: true }
  }
  return null
}

const formatIpRouting = (
  block: PlanPackagePolicyBlock | null | undefined
): PlanComparisonCell | null => {
  if (block?.is_roaming === true) {
    return { text: 'May route outside coverage', check: true }
  }
  if (block?.is_roaming === false) {
    return { text: 'Local routing', check: true }
  }
  return null
}

const formatDataAllowanceCell = (
  plan: PlanApiItem
): PlanComparisonCell | null => {
  const unlimited = isUnlimitedPlanRow(plan)
  const text = unlimited ? 'Unlimited' : formatPlanDataLabelShort(plan)
  if (text.length === 0) {
    return null
  }
  return {
    text,
    showUnlimitedIcon: unlimited,
    showMeterIcon: !unlimited,
  }
}

/** Short card bullets from structured package-details fields. */
export const buildShortPackageBullets = (
  data: PlanPackageDetailsData | null,
  maxCount = 3
): readonly string[] => {
  if (data === null) {
    return []
  }

  const bullets: string[] = []
  const push = (value: string | null): void => {
    if (value === null || value.length === 0) {
      return
    }
    bullets.push(value)
  }

  push(formatActivationWindow(data.provider_activation_policy))

  const validityDays = data.validity_policy?.validity_days
  const validityStarts = formatValidityStarts(
    data.validity_policy?.activation_policy
  )
  if (typeof validityDays === 'number' && validityDays > 0) {
    push(
      validityStarts !== null
        ? `${Math.trunc(validityDays)}d validity • ${validityStarts.toLowerCase()}`
        : `${Math.trunc(validityDays)}d validity`
    )
  } else {
    push(validityStarts)
  }

  const topUp = formatTopUp(data.top_up_option)
  if (topUp !== null) {
    push(topUp.text)
  }

  return bullets.slice(0, maxCount)
}

const emptyCell = (text = '—'): PlanComparisonCell => ({ text })

const textCell = (text: string | null): PlanComparisonCell | null =>
  text !== null ? { text } : null

const mergeRow = (
  key: PlanComparisonRowKey,
  label: string,
  unlimited: PlanComparisonCell | null,
  light: PlanComparisonCell | null
): PlanComparisonRow | null => {
  if (unlimited === null && light === null) {
    return null
  }
  return {
    key,
    label,
    unlimited: unlimited ?? emptyCell(),
    light: light ?? emptyCell(),
  }
}

export const buildPlanComparisonRows = (
  unlimitedPlan: PlanApiItem,
  lightPlan: PlanApiItem,
  unlimitedDetails: PlanPackageDetailsData | null,
  lightDetails: PlanPackageDetailsData | null
): readonly PlanComparisonRow[] => {
  const rows: PlanComparisonRow[] = []

  const dataRow = mergeRow(
    'data_allowance',
    'Data allowance',
    formatDataAllowanceCell(unlimitedPlan),
    formatDataAllowanceCell(lightPlan)
  )
  if (dataRow !== null) {
    rows.push(dataRow)
  }

  const unlimitedValidity = formatValidityPeriod(
    unlimitedDetails?.validity_policy
  )
  const lightValidity = formatValidityPeriod(lightDetails?.validity_policy)
  const validityRow = mergeRow(
    'validity',
    'Validity',
    textCell(unlimitedValidity),
    textCell(lightValidity)
  )
  if (validityRow !== null) {
    rows.push(validityRow)
  }

  const unlimitedActivation = formatActivationWindow(
    unlimitedDetails?.provider_activation_policy
  )
  const lightActivation = formatActivationWindow(
    lightDetails?.provider_activation_policy
  )
  const activationRow = mergeRow(
    'activation_window',
    'Activation window',
    textCell(unlimitedActivation),
    textCell(lightActivation)
  )
  if (activationRow !== null) {
    rows.push(activationRow)
  }

  const unlimitedStarts = formatValidityStarts(
    unlimitedDetails?.validity_policy?.activation_policy
  )
  const lightStarts = formatValidityStarts(
    lightDetails?.validity_policy?.activation_policy
  )
  const validityStartsRow = mergeRow(
    'validity_starts',
    'Validity starts',
    textCell(unlimitedStarts),
    textCell(lightStarts)
  )
  if (validityStartsRow !== null) {
    rows.push(validityStartsRow)
  }

  const topUpRow = mergeRow(
    'top_up',
    'Top-up',
    formatTopUp(unlimitedDetails?.top_up_option),
    formatTopUp(lightDetails?.top_up_option)
  )
  if (topUpRow !== null) {
    rows.push(topUpRow)
  }

  const ipRow = mergeRow(
    'ip_routing',
    'IP routing',
    formatIpRouting(unlimitedDetails?.ip_routing),
    formatIpRouting(lightDetails?.ip_routing)
  )
  if (ipRow !== null) {
    rows.push(ipRow)
  }

  return rows
}

export const fetchPlanPackageDetails = async (
  planId: number
): Promise<PlanPackageDetailsData | null> => {
  const cached = packageDetailsCache.get(planId)
  if (cached !== undefined) {
    return cached
  }

  const task = (async (): Promise<PlanPackageDetailsData | null> => {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/plans/${planId}/package-details`
      )
      if (!response.ok) {
        return null
      }
      const payload = (await response.json()) as PackageDetailsResponse
      return payload.data ?? null
    } catch {
      return null
    }
  })()

  packageDetailsCache.set(planId, task)
  return task
}

export const fetchPlanPackageDetailsForPlans = async (
  plans: readonly PlanApiItem[]
): Promise<ReadonlyMap<number, PlanPackageDetailsData | null>> => {
  const ids = plans
    .map(plan => plan.id)
    .filter((id): id is number => typeof id === 'number' && id > 0)

  const entries = await Promise.all(
    ids.map(async id => [id, await fetchPlanPackageDetails(id)] as const)
  )

  return new Map(entries)
}

type TranslateFn = (key: string) => string

export const getDestinationHeroFeatureTexts = (
  dataMode: DestinationDataMode,
  t: TranslateFn
): readonly string[] => {
  if (dataMode === 'unlimited') {
    return [
      t('featureUnlimited1'),
      t('featureUnlimited2'),
      t('featureUnlimited3'),
    ]
  }
  return [t('featureStandard1'), t('featureStandard2'), t('featureStandard3')]
}

export const splitFeatureColumns = (
  features: readonly string[]
): Readonly<{ left: readonly string[]; right: readonly string[] }> => {
  if (features.length <= 2) {
    return { left: features, right: [] }
  }
  return {
    left: features.slice(0, 2),
    right: features.slice(2),
  }
}

export const STATIC_LIGHT_PLAN_BULLETS = [
  '365d to activate',
  '30d validity • first connection',
  'Top-up within 180d',
] as const

export const STATIC_LIGHT_PLAN_SUBTITLE =
  'Enjoy eSIM with 20 GB data. Stay connected.'

export const STATIC_UNLIMITED_PLAN_SUBTITLE =
  'Enjoy eSIM with Unlimited Data. Stay limitless.'

export const getStaticGlobalPlanBullets = (): readonly string[] =>
  STATIC_LIGHT_PLAN_BULLETS

export const getStaticGlobalPlanSubtitle = (
  dataMode: DestinationDataMode
): string =>
  dataMode === 'unlimited'
    ? STATIC_UNLIMITED_PLAN_SUBTITLE
    : STATIC_LIGHT_PLAN_SUBTITLE

export const getGlobalPlanCardSubtitle = (
  plan: Readonly<{
    data_label?: string | null
    data_mb?: number | null
  }>,
  dataMode: DestinationDataMode
): string => {
  if (dataMode === 'unlimited') {
    return 'Enjoy eSIM with Unlimited data. Stay limitless.'
  }

  const dataLabel = formatPlanDataLabelShort(plan)
  const dataPart = dataLabel.length > 0 ? dataLabel : '25 GB'
  return `Enjoy eSIM with ${dataPart} data. Stay connected.`
}
