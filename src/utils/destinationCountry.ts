import { normalizeProviderCountryCode } from '@/utils/providerCountryCode'

export const DEFAULT_DESTINATION_COUNTRY_CODE = 'US'

/** Query param for destination page eSIM count (calculator + hero total). */
export const DESTINATION_ESIMS_PARAM = 'esims'

/** Query param to pre-select a catalog plan on the destination page. */
export const DESTINATION_PLAN_ID_PARAM = 'plan_id'

/** Query param for trip length on the destination page (homepage search, etc.). */
export const DESTINATION_DAYS_PARAM = 'days'

export const DESTINATION_ESIMS_MIN = 1
export const DESTINATION_ESIMS_MAX = 20

export function parseDestinationEsimCountParam(raw: string | null): number {
  if (!raw?.trim()) return DESTINATION_ESIMS_MIN
  const n = Number.parseInt(raw, 10)
  if (!Number.isFinite(n)) return DESTINATION_ESIMS_MIN
  return Math.min(Math.max(n, DESTINATION_ESIMS_MIN), DESTINATION_ESIMS_MAX)
}

export function parseDestinationDaysParam(raw: string | null): number | null {
  if (!raw?.trim()) return null
  const n = Number.parseInt(raw.trim(), 10)
  if (!Number.isFinite(n) || n <= 0) return null
  return Math.trunc(n)
}

export function normalizeDestinationCountryCode(raw: string | null): string {
  if (!raw?.trim()) return DEFAULT_DESTINATION_COUNTRY_CODE
  return normalizeProviderCountryCode(raw) ?? DEFAULT_DESTINATION_COUNTRY_CODE
}
