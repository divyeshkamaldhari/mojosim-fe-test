import { getLastBrowsedCountryCode } from '@/app/lib/resolved-country-storage'
import { normalizeProviderCountryCode } from '@/utils/providerCountryCode'

export function pickResolvedCountryCode(
  options: Readonly<{
    cartCountryCode?: string | null
    geoCountryCode?: string | null
  }>
): string | null {
  const fromCart = normalizeProviderCountryCode(options.cartCountryCode)
  if (fromCart) return fromCart

  const fromGeo = normalizeProviderCountryCode(options.geoCountryCode)
  if (fromGeo) return fromGeo

  return getLastBrowsedCountryCode()
}

export function getPrimaryCountryFromCartItems(
  items: ReadonlyArray<{
    destinations: ReadonlyArray<{ country_code: string }>
  }>
): string | null {
  for (const item of items) {
    const first = item.destinations[0]?.country_code
    const code = normalizeProviderCountryCode(first)
    if (code) return code
  }
  return null
}

export function moveResolvedCountryFirst<
  T extends { countryCode: string | null },
>(rows: readonly T[], resolvedCode: string | null | undefined): T[] {
  const normalized = normalizeProviderCountryCode(resolvedCode)
  if (!normalized || rows.length < 2) return [...rows]

  const index = rows.findIndex(
    row => row.countryCode?.toUpperCase() === normalized
  )
  if (index <= 0) return [...rows]

  const copy = [...rows]
  const [match] = copy.splice(index, 1)
  copy.unshift(match)
  return copy
}
