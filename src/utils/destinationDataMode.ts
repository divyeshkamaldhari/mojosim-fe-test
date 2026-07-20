import type { DestinationPlansQuery } from '@/utils/destinationPlansQuery'

type PlanRowLike = Readonly<{
  data_label?: string | null
  data_mb?: number | null
}>

/** URL `?data=standard` = fixed-allowance (non-unlimited) catalog; `unlimited` matches existing API. */
export type DestinationDataMode = 'standard' | 'unlimited'

export function parseDestinationDataMode(
  raw: string | null | undefined
): DestinationDataMode {
  const t = (raw ?? '').trim().toLowerCase()
  if (t === 'standard') return 'standard'
  return 'unlimited'
}

export function normalizedDataLabelKey(
  label: string | null | undefined
): string {
  return (label ?? '').toLowerCase().replace(/\s+/g, '')
}

export function isUnlimitedPlanRow(row: {
  data_label?: string | null
  data_mb?: number | null
}): boolean {
  const key = normalizedDataLabelKey(row.data_label)
  if (key === 'unlimited' || key.includes('unlimited')) return true
  return false
}

export function filterStandardPlans<
  T extends { data_label?: string | null; data_mb?: number | null },
>(rows: readonly T[]): T[] {
  return rows.filter(r => !isUnlimitedPlanRow(r))
}

export function stripDaysFromDestinationQuery(
  query: DestinationPlansQuery
): DestinationPlansQuery {
  if (query.planType === 'local') {
    return { planType: 'local', countryCode: query.countryCode }
  }
  return { planType: query.planType, region: query.region }
}

export function formatPlanDataLabelShort(row: PlanRowLike): string {
  const raw = typeof row.data_label === 'string' ? row.data_label.trim() : ''
  if (raw.length > 0) return raw
  const mb =
    typeof row.data_mb === 'number' && row.data_mb > 0 ? row.data_mb : null
  if (mb !== null) return `${mb} MB`
  return ''
}

type PlanVariantRowLike = PlanRowLike &
  Readonly<{
    name?: string | null
  }>

export type StandardPlanVariant = Readonly<{
  key: string
  dataMb: number
  label: string
}>

export function isVoiceSmsPlan(plan: { name?: string | null }): boolean {
  const name = typeof plan.name === 'string' ? plan.name : ''
  return /\bSMS\b/i.test(name) || /\bMins\b/i.test(name)
}

function extractVoiceSmsAddon(planName: string): string | null {
  const match = /-\s*(\d+\s*SMS\s*-\s*\d+\s*Mins)\s*-/i.exec(planName)
  if (!match) {
    return null
  }
  return match[1].replace(/\s+/g, ' ').trim()
}

export function standardPlanVariantKey(
  plan: PlanVariantRowLike
): string | null {
  const mb =
    typeof plan.data_mb === 'number' && plan.data_mb > 0
      ? Math.trunc(plan.data_mb)
      : null
  if (mb === null) {
    return null
  }
  if (!isVoiceSmsPlan(plan)) {
    return `${mb}:data`
  }
  const planName = typeof plan.name === 'string' ? plan.name : ''
  const addon = extractVoiceSmsAddon(planName)
  if (addon === null) {
    return `${mb}:voice-sms`
  }
  const normalized = addon.toLowerCase().replace(/\s+/g, '')
  return `${mb}:${normalized}`
}

export function buildStandardPlanVariants(
  rows: readonly PlanVariantRowLike[]
): StandardPlanVariant[] {
  const finite = filterStandardPlans([...rows])
  const byKey = new Map<string, StandardPlanVariant>()

  for (const row of finite) {
    const key = standardPlanVariantKey(row)
    if (key === null || byKey.has(key)) {
      continue
    }

    const dataMb = Math.trunc(row.data_mb as number)
    const dataLabel = formatPlanDataLabelShort(row)
    const baseLabel = dataLabel.length > 0 ? dataLabel : `${dataMb} MB`
    let label = baseLabel
    if (isVoiceSmsPlan(row)) {
      const planName = typeof row.name === 'string' ? row.name : ''
      const addon = extractVoiceSmsAddon(planName)
      if (addon !== null) {
        label = `${baseLabel} - ${addon}`
      }
    }

    byKey.set(key, { key, dataMb, label })
  }

  return [...byKey.values()].sort((a, b) => {
    if (a.dataMb !== b.dataMb) {
      return a.dataMb - b.dataMb
    }
    const aIsDataOnly = a.key.endsWith(':data') ? 0 : 1
    const bIsDataOnly = b.key.endsWith(':data') ? 0 : 1
    if (aIsDataOnly !== bIsDataOnly) {
      return aIsDataOnly - bIsDataOnly
    }
    return a.label.localeCompare(b.label)
  })
}
