import { normalizeProviderCountryCode } from '@/utils/providerCountryCode'

export type LocalDestinationRowLike = Readonly<{
  country_code?: string | null
  country_name?: string | null
  flag_url?: string | null
}>

/**
 * Airalo can return multiple local rows per country code (e.g. US → Puerto Rico + United States).
 * Pick the canonical display row when duplicates share a code.
 */
const PREFERRED_LOCAL_NAMES_BY_CODE: Readonly<
  Record<string, readonly string[]>
> = {
  US: ['United States'],
}

function preferenceRank(code: string, countryName: string): number {
  const preferred = PREFERRED_LOCAL_NAMES_BY_CODE[code]
  if (!preferred) return 1000
  const normalized = countryName.trim().toLowerCase()
  const idx = preferred.findIndex(name => name.toLowerCase() === normalized)
  return idx >= 0 ? idx : 1000
}

function shouldPreferIncoming(
  code: string,
  existingName: string,
  incomingName: string
): boolean {
  return preferenceRank(code, incomingName) < preferenceRank(code, existingName)
}

export function dedupeLocalDestinationRows<T extends LocalDestinationRowLike>(
  rows: readonly T[]
): T[] {
  const winners = new Map<string, T>()
  const order: string[] = []

  for (const row of rows) {
    const code = normalizeProviderCountryCode(row.country_code)
    const name = row.country_name?.trim()
    if (!code || !name) continue

    const existing = winners.get(code)
    if (!existing) {
      winners.set(code, row)
      order.push(code)
      continue
    }

    const existingName = existing.country_name?.trim() ?? ''
    if (shouldPreferIncoming(code, existingName, name)) {
      winners.set(code, row)
    }
  }

  return order
    .map(code => winners.get(code))
    .filter((row): row is T => row !== undefined)
}
