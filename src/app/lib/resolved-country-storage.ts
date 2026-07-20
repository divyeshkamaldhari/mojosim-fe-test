import { normalizeProviderCountryCode } from '@/utils/providerCountryCode'

const LAST_BROWSED_KEY = 'mojosim:last_browsed_country'
const DETECTED_GEO_KEY = 'mojosim:detected_geo_country'

const canUseSessionStorage = (): boolean => {
  return (
    typeof globalThis.sessionStorage !== 'undefined' &&
    globalThis.sessionStorage !== null
  )
}

function readCode(key: string): string | null {
  if (!canUseSessionStorage()) return null
  return normalizeProviderCountryCode(globalThis.sessionStorage.getItem(key))
}

function writeCode(key: string, code: string | null): void {
  if (!canUseSessionStorage()) return
  const normalized = normalizeProviderCountryCode(code)
  if (!normalized) {
    globalThis.sessionStorage.removeItem(key)
    return
  }
  globalThis.sessionStorage.setItem(key, normalized)
}

export function getLastBrowsedCountryCode(): string | null {
  return readCode(LAST_BROWSED_KEY)
}

export function setLastBrowsedCountryCode(code: string | null): void {
  writeCode(LAST_BROWSED_KEY, code)
}

export function getDetectedGeoCountryCode(): string | null {
  return readCode(DETECTED_GEO_KEY)
}

export function setDetectedGeoCountryCode(code: string | null): void {
  writeCode(DETECTED_GEO_KEY, code)
}
