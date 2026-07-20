import { DEFAULT_DESTINATION_COUNTRY_CODE } from '@/utils/destinationCountry'

export type DestinationPlansQuery = Readonly<
  | {
      planType: 'local'
      countryCode: string
      days?: number
    }
  | {
      planType: 'regional' | 'global'
      region: string
      days?: number
    }
>

type QueryParamsLike = Readonly<{
  get: (name: string) => string | null
}>

function trimParam(value: string | null | undefined): string {
  return typeof value === 'string' ? value.trim() : ''
}

function normalizeCountryCode(raw: string): string {
  const upper = raw.toUpperCase()
  return upper === 'UK' ? 'GB' : upper
}

function normalizeRegionName(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  // Guard against double-encoding (`%2520` etc). If already encoded, decode once.
  if (trimmed.includes('%')) {
    try {
      return decodeURIComponent(trimmed)
    } catch {
      return trimmed
    }
  }
  return trimmed
}

export function resolveDestinationPlansQuery(
  searchParams: QueryParamsLike,
  fallbackCountryCode: string = DEFAULT_DESTINATION_COUNTRY_CODE,
  options?: Readonly<{
    /** If present, use this country from the route slug instead of `?country=`. */
    countryCodeFromRoute?: string | null
    /** If present and no country is selected, use this region from the route slug. */
    regionFromRoute?: string | null
    /** Optional day count derived from `/destinations/<country>/<package>`. */
    daysFromRoute?: number | null
  }>
): DestinationPlansQuery {
  const countryRaw =
    trimParam(options?.countryCodeFromRoute ?? '') ||
    trimParam(searchParams.get('country'))
  if (countryRaw) {
    return {
      planType: 'local',
      countryCode: normalizeCountryCode(countryRaw),
      ...(options?.daysFromRoute && options.daysFromRoute > 0
        ? { days: Math.trunc(options.daysFromRoute) }
        : null),
    }
  }

  const regionRaw = normalizeRegionName(
    trimParam(options?.regionFromRoute ?? '') ||
      trimParam(searchParams.get('region'))
  )
  if (regionRaw) {
    return regionRaw.toLowerCase() === 'global'
      ? { planType: 'global', region: 'global' }
      : { planType: 'regional', region: regionRaw }
  }

  return {
    planType: 'local',
    countryCode: normalizeCountryCode(fallbackCountryCode),
    ...(options?.daysFromRoute && options.daysFromRoute > 0
      ? { days: Math.trunc(options.daysFromRoute) }
      : null),
  }
}
