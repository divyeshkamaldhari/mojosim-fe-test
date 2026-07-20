'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  getDetectedGeoCountryCode,
  setDetectedGeoCountryCode,
} from '@/app/lib/resolved-country-storage'
import { normalizeProviderCountryCode } from '@/utils/providerCountryCode'
import { pickResolvedCountryCode } from '@/utils/resolvedCountry'

async function fetchClientGeoCountryCode(): Promise<string | null> {
  try {
    const res = await fetch('https://ipapi.co/country_code/', {
      cache: 'no-store',
    })
    if (!res.ok) return null
    const text = (await res.text()).trim()
    return normalizeProviderCountryCode(text)
  } catch {
    return null
  }
}

type ResolvedCountryContextValue = Readonly<{
  geoCountryCode: string | null
  isGeoLoading: boolean
  resolveCountryCode: (cartCountryCode?: string | null) => string | null
}>

const ResolvedCountryContext =
  createContext<ResolvedCountryContextValue | null>(null)

export function ResolvedCountryProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [geoCountryCode, setGeoCountryCode] = useState<string | null>(() =>
    getDetectedGeoCountryCode()
  )
  const [isGeoLoading, setIsGeoLoading] = useState(
    () => getDetectedGeoCountryCode() === null
  )

  useEffect(() => {
    const cached = getDetectedGeoCountryCode()
    if (cached) {
      setGeoCountryCode(cached)
      setIsGeoLoading(false)
    }

    const controller = new AbortController()
    ;(async () => {
      try {
        const res = await fetch('/api/geo/country', {
          signal: controller.signal,
        })
        if (!res.ok) return
        const payload = (await res.json()) as {
          data?: { country_code?: string | null }
        }
        let code =
          typeof payload.data?.country_code === 'string'
            ? payload.data.country_code
            : null

        if (!code) {
          code = await fetchClientGeoCountryCode()
        }

        if (code) {
          setGeoCountryCode(code)
          setDetectedGeoCountryCode(code)
        }
      } catch {
        const code = await fetchClientGeoCountryCode()
        if (code) {
          setGeoCountryCode(code)
          setDetectedGeoCountryCode(code)
        }
      } finally {
        setIsGeoLoading(false)
      }
    })()

    return () => controller.abort()
  }, [])

  const resolveCountryCode = useCallback(
    (cartCountryCode?: string | null) =>
      pickResolvedCountryCode({ cartCountryCode, geoCountryCode }),
    [geoCountryCode]
  )

  const value = useMemo<ResolvedCountryContextValue>(
    () => ({
      geoCountryCode,
      isGeoLoading,
      resolveCountryCode,
    }),
    [geoCountryCode, isGeoLoading, resolveCountryCode]
  )

  return (
    <ResolvedCountryContext.Provider value={value}>
      {children}
    </ResolvedCountryContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useResolvedCountry(): ResolvedCountryContextValue {
  const ctx = useContext(ResolvedCountryContext)
  if (!ctx) {
    throw new Error(
      'useResolvedCountry must be used within ResolvedCountryProvider'
    )
  }
  return ctx
}
