'use client'

import { useParams, useSearchParams } from 'next/navigation'
import { useEffect, useMemo } from 'react'

import { useAvailableDestinationsData } from '@/components/destinations/DestinationsDataProvider'
import { useAvailableDestinationsByType } from '@/components/shared/AvailableDestinationsProvider'
import { setLastBrowsedCountryCode } from '@/app/lib/resolved-country-storage'
import {
  normalizeDestinationCountryCode,
  parseDestinationEsimCountParam,
  parseDestinationDaysParam,
  DESTINATION_DAYS_PARAM,
} from '@/utils/destinationCountry'
import { normalizeProviderCountryCode } from '@/utils/providerCountryCode'
import {
  parseDestinationsSlug,
  slugifyDestinationName,
  extractDaysFromPackageSlug,
} from '@/utils/destinationSlug'

function normalizeIsoCountryCode(raw: string): string {
  return normalizeProviderCountryCode(raw) ?? raw.trim().toUpperCase()
}

/** When the first path segment isn't an ISO code, match it to a local plan country from the API. */
function resolveCountryCodeFromSlugName(
  availableRows: ReadonlyArray<{
    country_code?: string | null
    country_name?: string | null
  }>,
  segmentLabel: string | null
): string | null {
  const raw = segmentLabel?.trim()
  if (!raw) return null
  const target = slugifyDestinationName(raw)
  if (!target) return null
  for (const row of availableRows) {
    const name = row.country_name?.trim()
    const code = row.country_code?.trim()
    if (!name || !code) continue
    if (slugifyDestinationName(name) === target) {
      return normalizeIsoCountryCode(code)
    }
  }
  return null
}

export function useDestinationPageCountry() {
  const searchParams = useSearchParams()
  const params = useParams()
  const route = parseDestinationsSlug((params as Record<string, unknown>)?.slug)
  const { rows: availableDestinations, isLoading: availableLoading } =
    useAvailableDestinationsData()
  const { data: availableByType } = useAvailableDestinationsByType()
  const resolvedRegionName = useMemo(() => {
    const raw = route.regionName?.trim() ?? ''
    if (!raw) return null
    const normalized = slugifyDestinationName(raw)
    if (!normalized) return null

    const all = [...availableByType.regional, ...availableByType.global]
    const match = all.find(r => {
      const name = r.region_name?.trim()
      if (!name) return false
      return slugifyDestinationName(name) === normalized
    })
    return match?.region_name?.trim() ?? null
  }, [availableByType.global, availableByType.regional, route.regionName])

  const slugResolvedCountryCode = useMemo(
    () =>
      route.countryCode
        ? null
        : resolveCountryCodeFromSlugName(
            availableDestinations,
            route.regionName
          ),
    [route.countryCode, route.regionName, availableDestinations]
  )

  // If the first slug looks like a region name but matches a purchasable local
  // country (e.g. `albania`), treat it as that country — not a regional product.
  let countryCode: string
  const hasRouteDestination = Boolean(
    route.countryCode || route.countrySlug || route.regionName
  )
  const queryCountryRaw = searchParams.get('country')
  if (route.countryCode != null && route.countryCode !== '') {
    countryCode = normalizeIsoCountryCode(route.countryCode)
  } else if (slugResolvedCountryCode) {
    countryCode = slugResolvedCountryCode
  } else {
    // If the destination is defined by the path (SEO routes), do not
    // default to `US`. Leave empty until we can resolve it.
    if (hasRouteDestination && (!queryCountryRaw || !queryCountryRaw.trim())) {
      countryCode = ''
    } else {
      countryCode = normalizeDestinationCountryCode(queryCountryRaw)
    }
  }

  let regionNameFromRoute: string | null
  if (route.countryCode != null && route.countryCode !== '') {
    regionNameFromRoute = null
  } else if (slugResolvedCountryCode) {
    regionNameFromRoute = null
  } else {
    regionNameFromRoute =
      hasRouteDestination && availableLoading
        ? null
        : (resolvedRegionName ?? route.regionName)
  }

  const countrySlug =
    route.countrySlug ??
    (slugResolvedCountryCode && route.regionName
      ? slugifyDestinationName(route.regionName)
      : null)

  const esimCount = parseDestinationEsimCountParam(searchParams.get('esims'))

  const packageDays = route.packageSlug
    ? extractDaysFromPackageSlug(route.packageSlug)
    : null
  const daysFromQuery = parseDestinationDaysParam(
    searchParams.get(DESTINATION_DAYS_PARAM)
  )
  const tripDays =
    route.days ??
    (slugResolvedCountryCode && packageDays !== null ? packageDays : null) ??
    daysFromQuery

  useEffect(() => {
    if (countryCode) {
      setLastBrowsedCountryCode(countryCode)
    }
  }, [countryCode])

  return {
    countryCode,
    countrySlug,
    regionNameFromRoute,
    packageSlug: route.packageSlug,
    tripDays,
    esimCount,
  }
}
