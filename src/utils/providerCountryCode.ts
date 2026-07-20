export const PROVIDER_COUNTRY_CODE_MIN_LENGTH = 2
export const PROVIDER_COUNTRY_CODE_MAX_LENGTH = 16

/** Airalo uses codes like USPR, GP-MG (not always ISO alpha-2). */
const PROVIDER_COUNTRY_CODE_PATTERN = /^[A-Z0-9-]{2,16}$/

export const normalizeProviderCountryCode = (
  raw: string | null | undefined
): string | null => {
  if (raw === null || raw === undefined) {
    return null
  }
  const trimmed = raw.trim()
  if (!trimmed) {
    return null
  }
  const upper = trimmed.toUpperCase() === 'UK' ? 'GB' : trimmed.toUpperCase()
  if (
    upper.length < PROVIDER_COUNTRY_CODE_MIN_LENGTH ||
    upper.length > PROVIDER_COUNTRY_CODE_MAX_LENGTH
  ) {
    return null
  }
  if (!PROVIDER_COUNTRY_CODE_PATTERN.test(upper)) {
    return null
  }
  return upper
}

export const isProviderCountryCode = (raw: string): boolean =>
  normalizeProviderCountryCode(raw) !== null

export const isIsoCountryCode = (raw: string): boolean =>
  /^[A-Z]{2}$/i.test(raw.trim())
