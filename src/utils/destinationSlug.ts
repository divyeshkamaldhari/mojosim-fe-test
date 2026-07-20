function slugifyName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replaceAll('&', 'and')
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-+|-+$/g, '')
}

export function slugifyDestinationName(value: string): string {
  return slugifyName(value)
}

export const REGION_URL_PREFIX = 'esim-'

export function buildSelectedPlanSlug(
  args: Readonly<{
    planName: string
  }>
): string {
  return slugifyName(args.planName)
}

export type DestinationsRouteState = Readonly<{
  /** First slug segment (e.g. `afghanistan`). */
  countrySlug: string | null
  /** ISO country code derived from slug mapping (e.g. `AF`). */
  countryCode: string | null
  /** If first slug is not a country, treat it as a region name. */
  regionName: string | null
  /** Second slug segment (e.g. `afghanistan-7-days`). */
  packageSlug: string | null
  /** Extracted day count (e.g. `7`). */
  days: number | null
}>

function normalizeSlugPart(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.trim().toLowerCase()
}

export function countryNameToSlug(name: string): string {
  return slugifyName(name)
}

function safeDecodePathSegment(value: string): string {
  // Next route params are already decoded in most cases, but we guard anyway.
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function looksLikeIsoCountryCode(raw: string): boolean {
  const trimmed = raw.trim()
  return /^[a-zA-Z]{2}$/.test(trimmed)
}

export function extractDaysFromPackageSlug(
  packageSlug: string | null
): number | null {
  if (!packageSlug) return null
  const normalized = normalizeSlugPart(packageSlug)
  if (!normalized) return null
  // Supports `...-7-days`, `...-7day`, `...-in-7days-...`, etc.
  const re = /(?:^|[-_])(\d+)(?:[-_]?day(?:s)?)(?:$|[-_])/
  const m = re.exec(normalized)
  const raw = m?.[1]
  if (!raw) return null
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) && n > 0 ? n : null
}

export function buildPackageSlug(countrySlug: string, days: number): string {
  const safeCountry = normalizeSlugPart(countrySlug) || 'destination'
  const safeDays = Math.max(1, Math.trunc(days))
  return `${safeCountry}-${safeDays}-days`
}

export function parseDestinationsSlug(
  slugParam: unknown
): DestinationsRouteState {
  let parts: unknown[] = []
  if (Array.isArray(slugParam)) parts = slugParam
  else if (typeof slugParam === 'string') parts = [slugParam]

  const firstRaw = typeof parts[0] === 'string' ? parts[0].trim() : ''
  const firstDecoded = firstRaw
    ? safeDecodePathSegment(firstRaw).replaceAll('+', ' ').trim()
    : ''
  const firstRegionSlug = (() => {
    const normalized = normalizeSlugPart(firstDecoded)
    if (!normalized.startsWith(REGION_URL_PREFIX)) return null
    const rest = normalized.slice(REGION_URL_PREFIX.length)
    return rest || null
  })()
  const slugCandidate = firstRegionSlug
    ? slugifyName(firstRegionSlug)
    : slugifyName(firstDecoded)
  const isoFromRoute =
    !firstRegionSlug && looksLikeIsoCountryCode(firstDecoded)
      ? firstDecoded.toUpperCase()
      : null

  // Dynamic country vs region resolution happens client-side using the
  // `/plans/destinations/available` catalog. Here we only detect ISO codes.
  const isCountryRoute = isoFromRoute !== null
  const countrySlug = isCountryRoute ? slugCandidate : null
  const countryCode = isoFromRoute
  const regionName = countryCode
    ? null
    : firstRegionSlug
      ? firstRegionSlug.replaceAll('-', ' ')
      : firstDecoded || null
  const packageSlug = normalizeSlugPart(parts[1]) || null
  // Only treat the 2nd segment as a days-package slug for country routes.
  // Region URLs use the 2nd segment for the selected plan slug (which may
  // contain "-3-days" etc as part of the plan name).
  const days = isCountryRoute ? extractDaysFromPackageSlug(packageSlug) : null

  return { countrySlug, countryCode, regionName, packageSlug, days }
}
