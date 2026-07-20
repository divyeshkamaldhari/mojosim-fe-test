'use client'

import Image from 'next/image'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type KeyboardEvent,
  type SyntheticEvent,
} from 'react'
import { useSearchParams } from 'next/navigation'

import {
  useActiveDestinationCountry,
  useAvailableDestinationsData,
  usePlansData,
  type AvailableDestinationRow,
  type PlanApiItem,
} from '@/components/destinations/DestinationsDataProvider'
import { useAvailableDestinationsByType } from '@/components/shared/AvailableDestinationsProvider'
import { usePathname, useRouter } from '@/i18n/routing'
import { DestinationFlag } from '@/components/shared/DestinationFlag'
import { API_CONFIG } from '@/config/api.config'
import {
  DESTINATION_DAYS_PARAM,
  DESTINATION_ESIMS_MAX,
  DESTINATION_ESIMS_MIN,
  DESTINATION_ESIMS_PARAM,
  DESTINATION_PLAN_ID_PARAM,
  parseDestinationDaysParam,
  parseDestinationEsimCountParam,
} from '@/utils/destinationCountry'
import { dedupeLocalDestinationRows } from '@/utils/dedupeLocalDestinations'
import {
  DESTINATION_ESIM_DISPLAY_CURRENCY_CODE,
  formatDestinationEsimMoneyAmount,
  getDestinationEsimCurrencyCode,
  pricingForCountryCode,
} from '@/utils/destinationEsimUnitPrice'
import { resolveDestinationPlansQuery } from '@/utils/destinationPlansQuery'
import { resolveFlagSrc } from '@/utils/resolveFlagSrc'
import {
  buildStandardPlanVariants,
  isUnlimitedPlanRow,
  parseDestinationDataMode,
  standardPlanVariantKey,
} from '@/utils/destinationDataMode'
import { Add, ExpandMore, Remove } from '@mui/icons-material'
import { Autocomplete, IconButton, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'

import dataAllowanceIcon from '@/assets/icons/data-allowance-icon.svg'
import infiniteIcon from '@/assets/icons/infinite.svg'
import {
  countryNameToSlug,
  buildSelectedPlanSlug,
  REGION_URL_PREFIX,
  slugifyDestinationName,
} from '@/utils/destinationSlug'
import { useDestinationPageCountry } from '@/hooks/useDestinationPageCountry'
import { useActiveCart } from '@/hooks/useActiveCart'

type DestinationOption = {
  name: string
  code: string
  price: number
  currency: string
  flagUrl?: string | null
}

type RegionOption = Readonly<{
  name: string
  value: string
  flagUrl?: string | null
}>

type AvailableDestinationsLocalPayload = Readonly<{
  success?: boolean
  data?: {
    local?: Array<{
      country_code?: string | null
      country_name?: string | null
      flag_url?: string | null
    }>
  }
}>

const DESTINATION_TYPEAHEAD_DEBOUNCE_MS = 300

type PlanOption = {
  id: number | null
  name: string
  validityDays: number
  unitPrice: number
  currency: string
}

/** Maps common free-text queries to ISO codes (aligned with hero search). */
const DESTINATION_QUERY_TO_CODE: Record<string, string> = {
  'united states': 'US',
  usa: 'US',
  'united kingdom': 'GB',
  uk: 'GB',
  britain: 'GB',
}

function normalizeDestinationSearchQuery(query: string): string {
  return query.trim().toLowerCase().replaceAll(/[-_]+/g, ' ')
}

function findDestinationFromUrlQuery(
  query: string,
  destinations: DestinationOption[]
): DestinationOption | null {
  const normalized = normalizeDestinationSearchQuery(query)
  const byAlias = DESTINATION_QUERY_TO_CODE[normalized]
  if (byAlias) {
    return destinations.find(d => d.code === byAlias) ?? null
  }
  const nameNorm = (name: string) => normalizeDestinationSearchQuery(name)
  return (
    destinations.find(d => nameNorm(d.name) === normalized) ??
    destinations.find(d => nameNorm(d.name).includes(normalized)) ??
    destinations.find(
      d => d.code.toLowerCase() === normalized.replaceAll(/\s+/g, '')
    ) ??
    null
  )
}

function mapAvailableLocalDestinationsToOptions(
  localRows: readonly AvailableDestinationRow[]
): DestinationOption[] {
  const out: DestinationOption[] = []

  for (const row of dedupeLocalDestinationRows(localRows)) {
    const code = row.country_code?.trim().toUpperCase()
    const nameRaw = row.country_name?.trim()
    if (!code || !nameRaw) continue

    out.push({
      // Keep canonical backend country name for URL slugs (e.g. "United States"),
      // but render "USA" in the UI via `destinationDropdownLabel`.
      name: nameRaw,
      code,
      ...pricingForCountryCode(code),
      flagUrl: row.flag_url?.trim() || null,
    })
  }

  return out
}

function destinationDropdownLabel(option: DestinationOption) {
  return option.name
}

function parsePlanValidityDays(value: unknown): number {
  if (typeof value !== 'number') return 0
  return Math.trunc(value)
}

function parsePlanPrice(value: unknown): number {
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number.parseFloat(value)
  return Number.NaN
}

function parsePlanCurrency(value: unknown): string {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim().toUpperCase()
  }
  return DESTINATION_ESIM_DISPLAY_CURRENCY_CODE
}

function parsePlanName(value: unknown, validityDays: number): string {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim()
  }
  return `${validityDays} day plan`
}

function mapPlanAggregation(rows: readonly PlanApiItem[]): Readonly<{
  options: PlanOption[]
  rowByValidityDays: Map<number, PlanApiItem>
}> {
  const byDays = new Map<number, PlanOption>()
  const rowByValidityDays = new Map<number, PlanApiItem>()

  for (const row of rows) {
    const validityDays = parsePlanValidityDays(row.validity_days)
    if (validityDays <= 0) continue

    const parsedPrice = parsePlanPrice(row.price)
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) continue

    const currency = parsePlanCurrency(row.currency)
    const name = parsePlanName(row.name, validityDays)

    const current = byDays.get(validityDays)
    if (!current || parsedPrice < current.unitPrice) {
      byDays.set(validityDays, {
        id: typeof row.id === 'number' ? row.id : null,
        name,
        validityDays,
        unitPrice: parsedPrice,
        currency,
      })
      rowByValidityDays.set(validityDays, row)
    }
  }

  const options = [...byDays.values()].sort(
    (a, b) => a.validityDays - b.validityDays
  )

  return { options, rowByValidityDays }
}

function resolveInitialValidityDays(
  planOptions: readonly PlanOption[],
  rowByValidityDays: Map<number, PlanApiItem>,
  ctx: Readonly<{
    initialPlanIdFromUrl: number | null
    initialPlanSlugNormalized: string
    daysFromUrl: number | null
    daysFromQuery: number | null
    initialValidityDays?: number
    savedValidityDays: number | null
  }>
): number | null {
  const dayOptions = planOptions.map(plan => plan.validityDays)

  if (ctx.initialPlanIdFromUrl !== null) {
    for (const [days, row] of rowByValidityDays.entries()) {
      if (
        typeof row.id === 'number' &&
        row.id === ctx.initialPlanIdFromUrl &&
        dayOptions.includes(days)
      ) {
        return days
      }
    }
  }

  if (ctx.initialPlanSlugNormalized.length > 0) {
    for (const [days, row] of rowByValidityDays.entries()) {
      const planName =
        typeof row.name === 'string' && row.name.trim().length > 0
          ? row.name.trim()
          : `${days} day plan`
      const slug = buildSelectedPlanSlug({ planName })
      if (
        slug.toLowerCase() === ctx.initialPlanSlugNormalized &&
        dayOptions.includes(days)
      ) {
        return days
      }
    }
  }

  if (ctx.daysFromUrl !== null && dayOptions.includes(ctx.daysFromUrl)) {
    return ctx.daysFromUrl
  }
  if (ctx.daysFromQuery !== null && dayOptions.includes(ctx.daysFromQuery)) {
    return ctx.daysFromQuery
  }
  if (
    typeof ctx.initialValidityDays === 'number' &&
    ctx.initialValidityDays > 0 &&
    dayOptions.includes(Math.trunc(ctx.initialValidityDays))
  ) {
    return Math.trunc(ctx.initialValidityDays)
  }
  if (
    ctx.savedValidityDays !== null &&
    dayOptions.includes(ctx.savedValidityDays)
  ) {
    return ctx.savedValidityDays
  }

  return dayOptions[0] ?? null
}

function daysFromYmdRange(
  start: string | undefined,
  end: string | undefined
): number | null {
  if (!start || !end) return null
  const startDate = new Date(start)
  const endDate = new Date(end)
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()))
    return null
  const diff =
    Math.floor((endDate.getTime() - startDate.getTime()) / DAY_IN_MS) + 1
  return diff > 0 ? diff : null
}

function trimParam(value: string | null | undefined): string {
  return typeof value === 'string' ? value.trim() : ''
}

function syntheticDestinationFromCode(code: string): DestinationOption {
  const normalized = code.toUpperCase() === 'UK' ? 'GB' : code.toUpperCase()
  return {
    name: normalized,
    code: normalized,
    ...pricingForCountryCode(normalized),
  }
}

export type EsimPricingCalculatorProps = Readonly<{
  initialCountryCode?: string
  initialDestinationQuery?: string
  /** Same matching as `destination` (e.g. `?region=afghanistan` → Afghanistan). */
  initialRegionQuery?: string
  initialStartDate?: string
  initialEndDate?: string
  /** Optional initial day selection (e.g. from `/destinations/<country>/<package>`). */
  initialValidityDays?: number
  /** Optional initial plan slug (e.g. `change-in-3days-1gb`). */
  initialPlanSlug?: string
  onTotalChange?: (summary: CalculatorTotalSummary) => void
  onSelectedPlanIdChange?: (planId: number | null) => void
  onSelectedPlanChange?: (plan: PlanApiItem | null) => void
}>

export type CalculatorTotalSummary = Readonly<{
  formattedTotal: string
  currencyCode: string
}>

const DAY_IN_MS = 1000 * 60 * 60 * 24

export default function EsimPricingCalculator({
  initialCountryCode,
  initialDestinationQuery,
  initialRegionQuery,
  initialStartDate,
  initialEndDate,
  initialValidityDays,
  initialPlanSlug,
  onTotalChange,
  onSelectedPlanIdChange,
  onSelectedPlanChange,
}: EsimPricingCalculatorProps = {}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const tCalc = useTranslations('DestinationCalculator')
  const dataMode = useMemo(
    () => parseDestinationDataMode(searchParams.get('data')),
    [searchParams]
  )
  const initialPlanIdFromUrl = useMemo(() => {
    const raw = searchParams.get(DESTINATION_PLAN_ID_PARAM)
    if (!raw?.trim()) return null
    const id = Number.parseInt(raw, 10)
    return Number.isFinite(id) && id > 0 ? id : null
  }, [searchParams])
  const { countryCode, regionNameFromRoute, tripDays } =
    useDestinationPageCountry()
  const resolvedRegion =
    trimParam(regionNameFromRoute) ||
    trimParam(searchParams.get('region')) ||
    trimParam(initialRegionQuery)
  const resolvedCountry =
    trimParam(countryCode) ||
    trimParam(searchParams.get('country')) ||
    trimParam(initialCountryCode)
  const isRegionMode = resolvedRegion.length > 0 && resolvedCountry.length === 0
  const tripDateKey = useMemo(() => {
    const start =
      trimParam(searchParams.get('start')) || trimParam(initialStartDate)
    const end = trimParam(searchParams.get('end')) || trimParam(initialEndDate)
    const days = trimParam(searchParams.get(DESTINATION_DAYS_PARAM))
    return `${start}|${end}|${days}`
  }, [searchParams, initialStartDate, initialEndDate])
  const [, startTransition] = useTransition()
  const [destinationOptions, setDestinationOptions] = useState<
    DestinationOption[]
  >([])
  const { rows: availableDestinationRows } = useAvailableDestinationsData()
  const { data: availableByType } = useAvailableDestinationsByType()

  const [regionOptions, setRegionOptions] = useState<RegionOption[]>([])
  const regionParamRaw = resolvedRegion
  const selectedRegion = useMemo(() => {
    if (!regionParamRaw) return null
    return (
      regionOptions.find(
        o => o.value.toLowerCase() === regionParamRaw.toLowerCase()
      ) ?? { name: regionParamRaw, value: regionParamRaw }
    )
  }, [regionOptions, regionParamRaw])
  const [regionInputValue, setRegionInputValue] = useState<string>(
    selectedRegion?.name ?? ''
  )

  const initialSelectedDestination = useMemo(() => {
    if (isRegionMode) return null
    const apiOptions = mapAvailableLocalDestinationsToOptions(
      availableDestinationRows
    )
    const countryRaw =
      trimParam(searchParams.get('country')) || trimParam(initialCountryCode)
    if (countryRaw) {
      return syntheticDestinationFromCode(countryRaw)
    }

    const destinationRaw =
      trimParam(searchParams.get('destination')) ||
      trimParam(searchParams.get('region')) ||
      trimParam(initialDestinationQuery) ||
      trimParam(initialRegionQuery)
    if (destinationRaw) {
      return findDestinationFromUrlQuery(destinationRaw, apiOptions)
    }

    return apiOptions[0] ?? null
  }, [
    searchParams,
    initialCountryCode,
    initialDestinationQuery,
    initialRegionQuery,
    isRegionMode,
    availableDestinationRows,
  ])

  const [selectedDestination, setSelectedDestination] =
    useState<DestinationOption | null>(initialSelectedDestination)
  const [destinationInputValue, setDestinationInputValue] = useState(
    initialSelectedDestination
      ? destinationDropdownLabel(initialSelectedDestination)
      : ''
  )
  const [destinationTypeaheadQuery, setDestinationTypeaheadQuery] = useState('')
  const [debouncedDestinationTypeahead, setDebouncedDestinationTypeahead] =
    useState('')
  /** When the user edits the country field without committing, do not overwrite from the URL. */
  const destinationUrlSyncSuspended = useRef(false)
  const [planOptions, setPlanOptions] = useState<PlanOption[]>([])
  const planRowByValidityDaysRef = useRef<Map<number, PlanApiItem>>(new Map())
  const [validityDaysOptions, setValidityDaysOptions] = useState<number[]>([])
  const [selectedStandardVariantKey, setSelectedStandardVariantKey] = useState<
    string | null
  >(null)
  const [selectedValidityDays, setSelectedValidityDays] = useState<
    number | null
  >(null)
  const lastValidityDaysByMode = useRef<Record<string, number | null>>({
    standard: null,
    unlimited: null,
  })
  const lastSelectedVariantKeyRef = useRef<string | null>(null)
  const activeDestKey = isRegionMode
    ? selectedRegion?.value
    : selectedDestination?.code
  const lastDestKeyRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (activeDestKey !== lastDestKeyRef.current) {
      lastDestKeyRef.current = activeDestKey
      lastValidityDaysByMode.current = {
        standard: null,
        unlimited: null,
      }
      lastSelectedVariantKeyRef.current = null
    }
  }, [activeDestKey])

  const [esimCount, setEsimCount] = useState(() =>
    parseDestinationEsimCountParam(searchParams.get(DESTINATION_ESIMS_PARAM))
  )
  const esimUrlSyncRequested = useRef(false)
  const plansQuery = useMemo(
    () =>
      resolveDestinationPlansQuery(
        searchParams,
        selectedDestination?.code ?? initialCountryCode ?? '',
        {
          countryCodeFromRoute: resolvedCountry || null,
          regionFromRoute: resolvedRegion || null,
          daysFromRoute: tripDays,
        }
      ),
    [
      searchParams,
      selectedDestination?.code,
      initialCountryCode,
      resolvedCountry,
      resolvedRegion,
      tripDays,
    ]
  )
  const { setActiveCountryCode } = useActiveDestinationCountry(
    selectedDestination?.code ?? resolvedCountry ?? ''
  )
  const { plans: sharedPlans, isLoading: plansQueryLoading } = usePlansData(
    plansQuery,
    dataMode
  )

  const standardVariants = useMemo(
    () => buildStandardPlanVariants(sharedPlans),
    [sharedPlans]
  )

  const effectiveStandardVariantKey = useMemo(() => {
    if (dataMode !== 'standard') return null
    if (
      selectedStandardVariantKey !== null &&
      standardVariants.some(
        variant => variant.key === selectedStandardVariantKey
      )
    ) {
      return selectedStandardVariantKey
    }
    return standardVariants[0]?.key ?? null
  }, [dataMode, selectedStandardVariantKey, standardVariants])

  const selectedStandardVariant = useMemo(
    () =>
      standardVariants.find(
        variant => variant.key === effectiveStandardVariantKey
      ) ?? null,
    [effectiveStandardVariantKey, standardVariants]
  )

  useEffect(() => {
    if (dataMode === 'unlimited') {
      setSelectedStandardVariantKey(null)
    }
  }, [dataMode])

  const selectedPlanOption = useMemo(
    () =>
      selectedValidityDays === null
        ? null
        : (planOptions.find(
            plan => plan.validityDays === selectedValidityDays
          ) ?? null),
    [planOptions, selectedValidityDays]
  )

  const validityDaysOptionsRef = useRef(validityDaysOptions)
  validityDaysOptionsRef.current = validityDaysOptions

  useEffect(() => {
    if (!isRegionMode) return
    setRegionInputValue(selectedRegion?.name ?? '')
  }, [isRegionMode, selectedRegion?.name])

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedDestinationTypeahead(destinationTypeaheadQuery)
    }, DESTINATION_TYPEAHEAD_DEBOUNCE_MS)
    return () => window.clearTimeout(id)
  }, [destinationTypeaheadQuery])

  useEffect(() => {
    if (isRegionMode) return
    if (!debouncedDestinationTypeahead) {
      setDestinationOptions(
        mapAvailableLocalDestinationsToOptions(availableDestinationRows)
      )
      return
    }
    const ac = new AbortController()
    ;(async () => {
      try {
        const params = new URLSearchParams({ q: debouncedDestinationTypeahead })
        const res = await fetch(
          `${API_CONFIG.BASE_URL}/plans/destinations/available?${params.toString()}`,
          { signal: ac.signal }
        )
        if (!res.ok) {
          if (!ac.signal.aborted) setDestinationOptions([])
          return
        }
        const payload = (await res.json()) as AvailableDestinationsLocalPayload
        const local = Array.isArray(payload.data?.local)
          ? payload.data.local
          : []
        const rows: AvailableDestinationRow[] = local.map(r => ({
          country_code: r.country_code ?? null,
          country_name: r.country_name ?? null,
          flag_url: r.flag_url ?? null,
        }))
        if (!ac.signal.aborted) {
          setDestinationOptions(mapAvailableLocalDestinationsToOptions(rows))
        }
      } catch {
        if (!ac.signal.aborted) setDestinationOptions([])
      }
    })()
    return () => ac.abort()
  }, [debouncedDestinationTypeahead, isRegionMode, availableDestinationRows])

  useEffect(() => {
    // URL → state sync; don't immediately write back to the router.
    esimUrlSyncRequested.current = false
    setEsimCount(
      parseDestinationEsimCountParam(searchParams.get(DESTINATION_ESIMS_PARAM))
    )
  }, [searchParams])

  useEffect(() => {
    if (!esimUrlSyncRequested.current) return
    esimUrlSyncRequested.current = false
    syncEsimsParamToUrl(esimCount)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esimCount])

  useEffect(() => {
    if (isRegionMode) {
      setActiveCountryCode(null)
      return
    }
    const routeCodeRaw = resolvedCountry.trim()
    const routeCode =
      routeCodeRaw.length > 0
        ? routeCodeRaw.toUpperCase() === 'UK'
          ? 'GB'
          : routeCodeRaw.toUpperCase()
        : null
    setActiveCountryCode(selectedDestination?.code ?? routeCode)
  }, [
    selectedDestination?.code,
    resolvedCountry,
    setActiveCountryCode,
    isRegionMode,
  ])

  const destinationCommittedValue = useMemo((): DestinationOption | null => {
    if (!selectedDestination) return null
    if (
      destinationInputValue.trim() !==
      destinationDropdownLabel(selectedDestination).trim()
    ) {
      return null
    }
    return selectedDestination
  }, [selectedDestination, destinationInputValue])

  useEffect(() => {
    if (!isRegionMode) return
    const next: RegionOption[] = []
    for (const row of availableByType.regional) {
      const name = row.region_name?.trim()
      if (!name) continue
      next.push({ name, value: name, flagUrl: row.flag_url ?? null })
    }
    for (const row of availableByType.global) {
      const name = row.region_name?.trim()
      if (!name) continue
      next.push({ name, value: name, flagUrl: row.flag_url ?? null })
    }

    const seen = new Set<string>()
    const deduped: RegionOption[] = []
    for (const opt of next) {
      const k = opt.value.toLowerCase()
      if (!k || seen.has(k)) continue
      seen.add(k)
      deduped.push(opt)
    }
    setRegionOptions(deduped)
  }, [availableByType.regional, availableByType.global, isRegionMode])

  useLayoutEffect(() => {
    if (initialPlanIdFromUrl === null) {
      return
    }

    const match = sharedPlans.find(
      plan => typeof plan.id === 'number' && plan.id === initialPlanIdFromUrl
    )
    if (!match || isUnlimitedPlanRow(match)) {
      return
    }

    const variantKey = standardPlanVariantKey(match)
    if (variantKey === null) {
      return
    }

    setSelectedStandardVariantKey(current =>
      current === variantKey ? current : variantKey
    )
  }, [initialPlanIdFromUrl, sharedPlans])

  useEffect(() => {
    const initialPlanSlugNormalized =
      typeof initialPlanSlug === 'string'
        ? initialPlanSlug.trim().toLowerCase()
        : ''
    const [startRaw, endRaw, daysRaw] = tripDateKey.split('|')
    const daysFromUrl = daysFromYmdRange(
      startRaw || undefined,
      endRaw || undefined
    )
    const daysFromQuery = parseDestinationDaysParam(daysRaw || null)
    const selectionCtx = {
      initialPlanIdFromUrl,
      initialPlanSlugNormalized,
      daysFromUrl,
      daysFromQuery,
      initialValidityDays,
    }

    if (dataMode === 'unlimited') {
      const { options: nextPlanOptions, rowByValidityDays } =
        mapPlanAggregation(sharedPlans)
      planRowByValidityDaysRef.current = rowByValidityDays
      const nextOptions = nextPlanOptions.map(plan => plan.validityDays)
      setPlanOptions(nextPlanOptions)
      setValidityDaysOptions(nextOptions)
      setSelectedValidityDays(() => {
        const nextVal = resolveInitialValidityDays(
          nextPlanOptions,
          rowByValidityDays,
          {
            ...selectionCtx,
            savedValidityDays: lastValidityDaysByMode.current.unlimited,
          }
        )
        if (nextVal !== null) {
          lastValidityDaysByMode.current.unlimited = nextVal
        }
        return nextVal
      })
      return
    }

    const variantKey = effectiveStandardVariantKey
    const tierRows =
      variantKey === null
        ? []
        : sharedPlans.filter(
            row =>
              !isUnlimitedPlanRow(row) &&
              standardPlanVariantKey(row) === variantKey
          )
    const { options: nextPlanOptions, rowByValidityDays } =
      mapPlanAggregation(tierRows)
    planRowByValidityDaysRef.current = rowByValidityDays
    const nextOptions = nextPlanOptions.map(plan => plan.validityDays)
    setPlanOptions(nextPlanOptions)
    setValidityDaysOptions(nextOptions)
    setSelectedValidityDays(() => {
      const nextVal = resolveInitialValidityDays(
        nextPlanOptions,
        rowByValidityDays,
        {
          ...selectionCtx,
          savedValidityDays: lastValidityDaysByMode.current.standard,
        }
      )
      if (nextVal !== null) {
        lastValidityDaysByMode.current.standard = nextVal
      }
      return nextVal
    })
  }, [
    sharedPlans,
    tripDateKey,
    initialValidityDays,
    initialPlanSlug,
    initialPlanIdFromUrl,
    dataMode,
    effectiveStandardVariantKey,
  ])

  useEffect(() => {
    if (isRegionMode) return
    if (!selectedDestination) return

    const synced = destinationOptions.find(
      d => d.code === selectedDestination.code
    )
    if (
      synced &&
      (synced.code !== selectedDestination.code ||
        synced.name !== selectedDestination.name)
    ) {
      setSelectedDestination(synced)
      setDestinationInputValue(destinationDropdownLabel(synced))
    }
  }, [destinationOptions, selectedDestination, isRegionMode])

  const countryCodeFromUrl = useMemo(() => {
    const raw =
      trimParam(searchParams.get('country')) || trimParam(initialCountryCode)
    if (!raw) return null
    return raw.toUpperCase() === 'UK' ? 'GB' : raw.toUpperCase()
  }, [searchParams, initialCountryCode])

  const destinationQueryFromUrl = useMemo(() => {
    return (
      trimParam(searchParams.get('destination')) ||
      trimParam(searchParams.get('region')) ||
      trimParam(initialDestinationQuery) ||
      trimParam(initialRegionQuery)
    )
  }, [searchParams, initialDestinationQuery, initialRegionQuery])

  useEffect(() => {
    destinationUrlSyncSuspended.current = false
  }, [countryCodeFromUrl, destinationQueryFromUrl])

  const destinationOptionsResolved = useMemo(() => {
    const searching =
      destinationTypeaheadQuery.trim().length > 0 ||
      debouncedDestinationTypeahead.trim().length > 0
    if (searching) {
      return destinationOptions
    }
    if (!countryCodeFromUrl) return destinationOptions
    if (destinationOptions.some(d => d.code === countryCodeFromUrl)) {
      return destinationOptions
    }
    return [
      ...destinationOptions,
      syntheticDestinationFromCode(countryCodeFromUrl),
    ]
  }, [
    destinationOptions,
    countryCodeFromUrl,
    destinationTypeaheadQuery,
    debouncedDestinationTypeahead,
  ])

  useEffect(() => {
    if (destinationUrlSyncSuspended.current) return

    const countryParam = countryCodeFromUrl
    const destQuery = destinationQueryFromUrl

    if (countryParam) {
      const opt = destinationOptionsResolved.find(d => d.code === countryParam)
      if (opt) {
        const nextLabel = destinationDropdownLabel(opt)
        if (
          !selectedDestination ||
          selectedDestination.code !== opt.code ||
          selectedDestination.name !== opt.name
        ) {
          setSelectedDestination(opt)
        }
        if (destinationInputValue !== nextLabel) {
          setDestinationInputValue(nextLabel)
          setDestinationTypeaheadQuery('')
        }
      }
    } else if (destQuery) {
      const opt = findDestinationFromUrlQuery(
        destQuery,
        destinationOptionsResolved
      )
      if (opt) {
        const nextLabel = destinationDropdownLabel(opt)
        if (
          !selectedDestination ||
          selectedDestination.code !== opt.code ||
          selectedDestination.name !== opt.name
        ) {
          setSelectedDestination(opt)
        }
        if (destinationInputValue !== nextLabel) {
          setDestinationInputValue(nextLabel)
          setDestinationTypeaheadQuery('')
        }
      }
    }
  }, [
    countryCodeFromUrl,
    destinationOptionsResolved,
    destinationQueryFromUrl,
    destinationInputValue,
    selectedDestination,
  ])

  useEffect(() => {
    if (destinationUrlSyncSuspended.current) return
    const [startRaw, endRaw, daysRaw] = tripDateKey.split('|')
    const daysFromUrl = daysFromYmdRange(
      startRaw || undefined,
      endRaw || undefined
    )
    const daysFromQuery = parseDestinationDaysParam(daysRaw || null)
    const requestedDays = daysFromUrl ?? daysFromQuery
    if (requestedDays === null) return
    const opts = validityDaysOptionsRef.current
    if (!opts.includes(requestedDays)) return
    setSelectedValidityDays(requestedDays)
    lastValidityDaysByMode.current[dataMode] = requestedDays
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripDateKey])

  const syncEsimsParamToUrl = (count: number) => {
    startTransition(() => {
      const next = new URLSearchParams(searchParams.toString())
      if (count <= DESTINATION_ESIMS_MIN) {
        next.delete(DESTINATION_ESIMS_PARAM)
      } else {
        next.set(DESTINATION_ESIMS_PARAM, String(count))
      }
      router.replace(`${pathname}?${next.toString()}`, { scroll: false })
    })
  }

  const handleDestinationChange = (
    _: SyntheticEvent,
    value: DestinationOption | null
  ) => {
    // Do not allow clearing (clear indicator is hidden).
    if (!value) return
    destinationUrlSyncSuspended.current = true
    setSelectedDestination(value)
    setDestinationInputValue(value ? destinationDropdownLabel(value) : '')
    startTransition(() => {
      const nextQs = new URLSearchParams(searchParams.toString())
      // Country is now in the route, not in the query string.
      nextQs.delete('country')
      nextQs.delete('destination')
      nextQs.delete('region')

      const parts = pathname.split('/').filter(Boolean)
      const idx = parts.indexOf('destinations')
      const base =
        idx >= 0 ? `/${parts.slice(0, idx + 1).join('/')}` : '/destinations'
      const nextPath = `${base}/${REGION_URL_PREFIX}${countryNameToSlug(
        value.name
      )}`
      const qs = nextQs.toString()
      router.replace(qs ? `${nextPath}?${qs}` : nextPath)
    })
    queueMicrotask(() => {
      destinationUrlSyncSuspended.current = false
    })
  }

  const clearCommittedDestination = () => {
    destinationUrlSyncSuspended.current = true
    setSelectedDestination(null)
    setDestinationInputValue('')
    setDestinationTypeaheadQuery('')
    startTransition(() => {
      const nextQs = new URLSearchParams(searchParams.toString())
      nextQs.delete('country')
      nextQs.delete('destination')
      nextQs.delete('region')
      const parts = pathname.split('/').filter(Boolean)
      const idx = parts.indexOf('destinations')
      const base =
        idx >= 0 ? `/${parts.slice(0, idx + 1).join('/')}` : '/destinations'
      const qs = nextQs.toString()
      router.replace(qs ? `${base}?${qs}` : base)
    })
    queueMicrotask(() => {
      destinationUrlSyncSuspended.current = false
    })
  }

  /**
   * Total = selected plan unit price × eSIM count.
   * When no plan is available, total is shown as zero.
   */
  const hasSelectedPlan = useMemo(
    () =>
      selectedValidityDays !== null &&
      planOptions.some(plan => plan.validityDays === selectedValidityDays),
    [selectedValidityDays, planOptions]
  )

  const totalSummary = useMemo(() => {
    const unitPrice = selectedPlanOption?.unitPrice ?? 0
    const currencyCode =
      selectedPlanOption?.currency ?? getDestinationEsimCurrencyCode()
    const totalAmount = unitPrice * esimCount

    return {
      currencyCode,
      formattedTotal: formatDestinationEsimMoneyAmount(
        totalAmount,
        currencyCode
      ),
    } as const
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDestination, selectedValidityDays, planOptions, esimCount])

  useEffect(() => {
    onTotalChange?.(totalSummary)
  }, [onTotalChange, totalSummary])

  useEffect(() => {
    if (!onSelectedPlanIdChange) return
    if (selectedValidityDays === null) {
      onSelectedPlanIdChange(null)
      return
    }
    const plan = planOptions.find(p => p.validityDays === selectedValidityDays)
    onSelectedPlanIdChange(plan?.id ?? null)
  }, [onSelectedPlanIdChange, planOptions, selectedValidityDays])

  useEffect(() => {
    if (!onSelectedPlanChange) return
    if (selectedValidityDays === null) {
      onSelectedPlanChange(null)
      return
    }
    onSelectedPlanChange(
      planRowByValidityDaysRef.current.get(selectedValidityDays) ?? null
    )
  }, [onSelectedPlanChange, selectedValidityDays, sharedPlans])

  const incrementCount = () => {
    esimUrlSyncRequested.current = true
    setEsimCount(prev => (prev < DESTINATION_ESIMS_MAX ? prev + 1 : prev))
  }
  const decrementCount = () => {
    esimUrlSyncRequested.current = true
    setEsimCount(prev => (prev > DESTINATION_ESIMS_MIN ? prev - 1 : prev))
  }

  const {
    isLoading: isCartLoading,
    isFetching: isCartFetching,
    isAuthHydrated,
    addOrReplaceCartItem,
    isAdding: isCartMutationBusy,
  } = useActiveCart()
  const [addToCartError, setAddToCartError] = useState<string | null>(null)
  const isCartResolving = isAuthHydrated && (isCartLoading || isCartFetching)

  const selectedPlanIdForCart = useMemo(() => {
    if (selectedValidityDays === null) return null
    const plan = planOptions.find(x => x.validityDays === selectedValidityDays)
    const id = plan?.id
    return typeof id === 'number' && id > 0 ? id : null
  }, [planOptions, selectedValidityDays])

  useEffect(() => {
    setAddToCartError(null)
  }, [selectedValidityDays, esimCount])

  const handleAddToCart = useCallback(async () => {
    setAddToCartError(null)
    if (!hasSelectedPlan || selectedPlanIdForCart === null) return
    if (!isAuthHydrated) return
    try {
      await addOrReplaceCartItem({
        plan_id: selectedPlanIdForCart,
        quantity: esimCount,
      })
      void router.push('/cart')
    } catch {
      setAddToCartError(
        'We could not add this plan to your cart. Please try again.'
      )
    }
  }, [
    addOrReplaceCartItem,
    esimCount,
    hasSelectedPlan,
    isAuthHydrated,
    router,
    selectedPlanIdForCart,
  ])

  return (
    <div className='flex flex-1 flex-col'>
      <div className='mb-2 flex items-center gap-[12px]'>
        <Image
          src={dataMode === 'unlimited' ? infiniteIcon : dataAllowanceIcon}
          alt={
            dataMode === 'unlimited'
              ? tCalc('cardIconUnlimitedAlt')
              : tCalc('cardIconStandardAlt')
          }
          width={20}
          height={20}
        />
        <p className='font-normal text-[18px] md:text-[20px] lg:text-[22px] leading-[1.2] tracking-[-0.02em] text-black mb-0'>
          {dataMode === 'unlimited'
            ? tCalc('cardTitleUnlimited')
            : tCalc('cardTitleStandard')}
        </p>
      </div>

      {isRegionMode ? (
        <Autocomplete
          options={regionOptions}
          value={selectedRegion ?? null}
          inputValue={regionInputValue}
          filterSelectedOptions={regionInputValue.trim().length === 0}
          clearIcon={null}
          slotProps={{ clearIndicator: { sx: { display: 'none' } } }}
          isOptionEqualToValue={(a, b) => a.value === b.value}
          onInputChange={(_, value, reason) => {
            if (reason === 'reset') {
              setRegionInputValue(selectedRegion?.name ?? '')
              return
            }
            setRegionInputValue(value ?? '')
          }}
          onChange={(_, value) => {
            if (!value) return
            setRegionInputValue(value.name ?? '')
            startTransition(() => {
              const nextQs = new URLSearchParams(searchParams.toString())
              // Region is now in the route, not in the query string.
              nextQs.delete('country')
              nextQs.delete('destination')
              nextQs.delete('region')

              const parts = pathname.split('/').filter(Boolean)
              const idx = parts.indexOf('destinations')
              const base =
                idx >= 0
                  ? `/${parts.slice(0, idx + 1).join('/')}`
                  : '/destinations'
              const regionSlug = slugifyDestinationName(value.value)
              const nextPath = regionSlug
                ? `${base}/${REGION_URL_PREFIX}${regionSlug}`
                : base
              const qs = nextQs.toString()
              router.replace(qs ? `${nextPath}?${qs}` : nextPath)
            })
          }}
          getOptionLabel={o => o.name}
          renderOption={(props, option) => (
            <li {...props} key={option.value} title={option.name}>
              <span className='flex w-full items-center gap-3'>
                <span className='w-7 h-7 rounded-full overflow-hidden bg-[#F3F4F6] flex items-center justify-center shrink-0'>
                  {option.flagUrl ? (
                    <img
                      src={resolveFlagSrc(option.flagUrl)}
                      alt=''
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <span className='text-[11px] font-medium text-[#6B7280]'>
                      {option.name.trim().slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </span>
                <span className='min-w-0 truncate'>{option.name}</span>
              </span>
            </li>
          )}
          popupIcon={<ExpandMore sx={{ fontSize: 18 }} />}
          sx={{ mt: 1, mb: '20px' }}
          renderInput={params => (
            <TextField
              {...params}
              size='small'
              placeholder='Select region'
              slotProps={{
                htmlInput: {
                  ...params.inputProps,
                  value: params.inputProps.value ?? '',
                },
                input: {
                  ...params.InputProps,
                  startAdornment: selectedRegion ? (
                    <span className='inline-flex items-center mr-2'>
                      <span className='w-6 h-6 rounded-full overflow-hidden bg-[#F3F4F6] flex items-center justify-center'>
                        {selectedRegion.flagUrl ? (
                          <img
                            src={resolveFlagSrc(selectedRegion.flagUrl)}
                            alt=''
                            className='w-full h-full object-cover'
                          />
                        ) : (
                          <span className='text-[10px] font-medium text-[#6B7280]'>
                            {selectedRegion.name
                              .trim()
                              .slice(0, 1)
                              .toUpperCase()}
                          </span>
                        )}
                      </span>
                    </span>
                  ) : null,
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'transparent',
                  borderRadius: '10px',
                  boxShadow: 'unset',
                  width: '100%',
                  fontWeight: 400,
                  height: '50px',
                  fontSize: '15px',
                  lineHeight: '100%',
                  letterSpacing: '0%',
                  outline: 'none',
                  color: '#696969',
                  '& fieldset': {
                    border: '1px solid #A7B8BE',
                  },
                  '&:hover fieldset': {
                    border: '1px solid #A7B8BE',
                  },
                  '&.Mui-focused fieldset': {
                    border: '1px solid #A7B8BE',
                  },
                },
              }}
            />
          )}
        />
      ) : (
        <Autocomplete
          options={destinationOptionsResolved}
          // MUI types use `undefined` for empty with disableClearable, but `undefined`
          // makes useControlled treat the Autocomplete as uncontrolled; keep `null` at runtime.
          value={destinationCommittedValue as DestinationOption | undefined}
          inputValue={destinationInputValue ?? ''}
          disableClearable
          filterSelectedOptions={destinationTypeaheadQuery.trim().length === 0}
          clearIcon={null}
          slotProps={{
            clearIndicator: { sx: { display: 'none' } },
          }}
          isOptionEqualToValue={(a, b) => a.code === b.code}
          handleHomeEndKeys
          onInputChange={(_, value, reason) => {
            const selectedLabel = selectedDestination
              ? destinationDropdownLabel(selectedDestination)
              : ''
            if (reason === 'input') {
              destinationUrlSyncSuspended.current = true
              setDestinationTypeaheadQuery(value.trim())
              setDestinationInputValue(value)
              return
            }
            if (reason === 'reset') {
              // MUI emits "reset" while editing after `value` uncommits (e.g. backspace).
              // Only snap back to the selected label when the input already matches it.
              if (value !== selectedLabel) {
                destinationUrlSyncSuspended.current = true
                setDestinationTypeaheadQuery(value.trim())
                setDestinationInputValue(value)
                return
              }
              setDestinationTypeaheadQuery('')
              setDestinationInputValue(selectedLabel)
              queueMicrotask(() => {
                destinationUrlSyncSuspended.current = false
              })
              return
            }
            if (reason === 'clear') {
              destinationUrlSyncSuspended.current = true
              setDestinationTypeaheadQuery('')
              setDestinationInputValue('')
              return
            }
            setDestinationInputValue(value)
          }}
          onChange={handleDestinationChange}
          onBlur={() => {
            destinationUrlSyncSuspended.current = false
            if (selectedDestination) {
              setDestinationInputValue(
                destinationDropdownLabel(selectedDestination)
              )
              setDestinationTypeaheadQuery('')
            }
          }}
          getOptionLabel={option => destinationDropdownLabel(option)}
          filterOptions={options => options}
          renderOption={(props, option) => (
            <li {...props} key={option.code} title={option.name}>
              <span className='flex w-full items-center gap-3'>
                <span className='w-7 h-7 rounded-full overflow-hidden bg-[#F3F4F6] flex items-center justify-center shrink-0'>
                  <DestinationFlag
                    countryCode={option.code}
                    flagUrl={option.flagUrl}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </span>
                <span className='min-w-0 truncate'>
                  {destinationDropdownLabel(option)}
                </span>
              </span>
            </li>
          )}
          popupIcon={<ExpandMore sx={{ fontSize: 18 }} />}
          sx={{ mt: 1, mb: '20px' }}
          renderInput={params => (
            <TextField
              {...params}
              size='small'
              placeholder='Select destination'
              slotProps={{
                htmlInput: {
                  ...params.inputProps,
                  value: params.inputProps.value ?? '',
                  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
                    params.inputProps.onKeyDown?.(e)
                    if (e.defaultPrevented) return
                    if (e.key !== 'Backspace') return
                    if (!selectedDestination) return
                    const label =
                      destinationDropdownLabel(selectedDestination).trim()
                    const current = e.currentTarget.value.trim()
                    if (current !== label || label.length === 0) return
                    e.preventDefault()
                    clearCommittedDestination()
                  },
                },
                input: {
                  ...params.InputProps,
                  startAdornment: destinationCommittedValue ? (
                    <span className='inline-flex items-center mr-2'>
                      <span className='w-6 h-6 rounded-full overflow-hidden bg-[#F3F4F6] flex items-center justify-center'>
                        <DestinationFlag
                          countryCode={destinationCommittedValue.code}
                          flagUrl={destinationCommittedValue.flagUrl}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                        />
                      </span>
                    </span>
                  ) : (
                    params.InputProps.startAdornment
                  ),
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'transparent',
                  borderRadius: '10px',
                  boxShadow: 'unset',
                  width: '100%',
                  fontWeight: 400,
                  height: '50px',
                  fontSize: '15px',
                  lineHeight: '100%',
                  letterSpacing: '0%',
                  outline: 'none',
                  color: '#696969',
                  '& fieldset': {
                    border: '1px solid #A7B8BE',
                  },
                  '&:hover fieldset': {
                    border: '1px solid #A7B8BE',
                  },
                  '&.Mui-focused fieldset': {
                    border: '1px solid #A7B8BE',
                  },
                },
              }}
            />
          )}
        />
      )}
      {dataMode === 'standard' ? (
        <>
          <p className='font-normal text-[18px] md:text-[20px] lg:text-[22px] leading-[100%] tracking-[-0.02em] text-black mb-[6px]'>
            {tCalc('gbTitle')}
          </p>
          <p className='font-normal text-[15px] leading-[100%] tracking-normal text-[#5B5D63] mb-[8px]'>
            {tCalc('gbSubtitle')}
          </p>
          <Autocomplete
            options={standardVariants}
            value={selectedStandardVariant}
            onChange={(_, value) => {
              if (value === null) return
              setSelectedStandardVariantKey(value.key)
              lastSelectedVariantKeyRef.current = value.key
            }}
            disabled={standardVariants.length === 0 || plansQueryLoading}
            noOptionsText={tCalc('gbEmpty')}
            clearIcon={null}
            slotProps={{
              clearIndicator: { sx: { display: 'none' } },
            }}
            isOptionEqualToValue={(a, b) => a.key === b.key}
            getOptionLabel={variant => variant.label}
            popupIcon={<ExpandMore sx={{ fontSize: 18 }} />}
            sx={{
              mt: 0,
              mb: '20px',
              '& .MuiOutlinedInput-root': {
                color: '#696969',
                fontWeight: 400,
                fontSize: '15px',
                lineHeight: '100%',
                letterSpacing: '0%',
                textAlign: 'center',
                padding: '5px 12px',
                '& fieldset': {
                  border: '1px solid #A7B8BE',
                  borderRadius: '10px',
                },
              },
            }}
            renderInput={params => (
              <TextField
                {...params}
                fullWidth
                size='small'
                slotProps={{
                  htmlInput: {
                    ...params.inputProps,
                    value: params.inputProps.value ?? '',
                  },
                }}
                placeholder={
                  plansQueryLoading
                    ? tCalc('gbLoading')
                    : standardVariants.length === 0
                      ? tCalc('gbEmpty')
                      : tCalc('gbPlaceholder')
                }
              />
            )}
          />
        </>
      ) : null}
      <p className='font-normal text-[18px] md:text-[20px] lg:text-[22px] leading-[100%] tracking-[-0.02em] text-black mb-[6px]'>
        {tCalc('daysTitle')}
      </p>
      <p className='font-normal text-[15px] leading-[100%] tracking-normal text-[#5B5D63] mb-[8px]'>
        {tCalc('daysSubtitle')}
      </p>
      <div className=''>
        <Autocomplete
          options={validityDaysOptions}
          value={selectedValidityDays ?? null}
          onChange={(_, value) => {
            if (value === null) return
            setSelectedValidityDays(value)
            lastValidityDaysByMode.current[dataMode] = value
          }}
          clearIcon={null}
          slotProps={{
            clearIndicator: { sx: { display: 'none' } },
          }}
          disabled={validityDaysOptions.length === 0}
          noOptionsText={tCalc('daysNoOptions')}
          isOptionEqualToValue={(a, b) => a === b}
          getOptionLabel={option => `${option} day${option === 1 ? '' : 's'}`}
          popupIcon={<ExpandMore sx={{ fontSize: 18 }} />}
          sx={{
            mt: 0,
            mb: '20px',
            '& .MuiOutlinedInput-root': {
              color: '#696969',
              fontWeight: 400,
              fontSize: '15px',
              lineHeight: '100%',
              letterSpacing: '0%',
              textAlign: 'center',
              padding: '5px 12px',
              '& fieldset': {
                border: '1px solid #A7B8BE',
                borderRadius: '10px',
              },
            },
          }}
          renderInput={params => (
            <TextField
              {...params}
              fullWidth
              size='small'
              slotProps={{
                htmlInput: {
                  ...params.inputProps,
                  value: params.inputProps.value ?? '',
                },
              }}
              placeholder={
                validityDaysOptions.length === 0
                  ? tCalc('daysPlaceholderEmpty')
                  : tCalc('daysPlaceholder')
              }
            />
          )}
        />
      </div>
      <p className='font-normal text-[18px] md:text-[20px] lg:text-[22px] leading-[100%] tracking-[-0.02em] text-black mb-[6px]'>
        Number of eSIMs
      </p>
      <p className='font-normal text-[15px] leading-[100%] tracking-normal text-[#5B5D63] mb-[8px]'>
        How many travelers?
      </p>
      <div className=''>
        <div className='border border-[#A7B8BE] rounded-[10px] h-[50px] py-[13px] px-[15px] text-[#696969] flex items-center justify-between'>
          <IconButton
            onClick={decrementCount}
            size='small'
            aria-label='Decrease eSIM count'
            disabled={esimCount <= DESTINATION_ESIMS_MIN}
          >
            <Remove sx={{ fontSize: 16 }} />
          </IconButton>
          <span className='font-normal text-[15px] leading-[100%] text-[#696969] text-center'>
            {esimCount}
          </span>
          <IconButton
            onClick={incrementCount}
            size='small'
            aria-label='Increase eSIM count'
            disabled={esimCount >= DESTINATION_ESIMS_MAX}
          >
            <Add sx={{ fontSize: 16 }} />
          </IconButton>
        </div>
      </div>

      <div className='mt-[16px] sm:mt-[20px] md:mt-[26px] md:mb-[25px] flex items-end justify-between gap-3'>
        <span className='font-normal text-[16px] leading-[1.2] text-[#2C2D30]'>
          Total
        </span>
        <div className='flex items-end gap-1'>
          <span className='font-semibold text-[22px] leading-[100%] tracking-normal text-[#2C2D30]'>
            {totalSummary.formattedTotal}
          </span>
          <span className='font-normal text-[15px] leading-[1.2] text-[#2C2D30]'>
            {totalSummary.currencyCode}
          </span>
        </div>
      </div>

      {addToCartError ? (
        <p
          className='mt-3 text-[14px] leading-[1.3] text-[#B42318]'
          role='alert'
        >
          {addToCartError}
        </p>
      ) : null}

      <button
        type='button'
        onClick={() => {
          void handleAddToCart()
        }}
        className='mt-[15px] md:mt-auto bg-[#00B093] hover:bg-[#008a74] font-semibold text-[15px] leading-[1.2] rounded-[10px] py-[12px] px-[16px] text-white disabled:cursor-not-allowed disabled:bg-[#9AD9CE] transition-colors'
        disabled={
          !hasSelectedPlan ||
          selectedPlanIdForCart === null ||
          isCartMutationBusy ||
          isCartResolving
        }
        aria-disabled={
          !hasSelectedPlan ||
          selectedPlanIdForCart === null ||
          isCartMutationBusy ||
          isCartResolving
        }
      >
        {isCartMutationBusy
          ? tCalc('adding')
          : dataMode === 'unlimited'
            ? tCalc('ctaUnlimited')
            : tCalc('ctaStandard')}
      </button>
    </div>
  )
}
