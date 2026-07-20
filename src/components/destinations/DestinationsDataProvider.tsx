'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { setLastBrowsedCountryCode } from '@/app/lib/resolved-country-storage'
import { API_CONFIG } from '@/config/api.config'
import { useAvailableDestinationsByType } from '@/components/shared/AvailableDestinationsProvider'
import type { DestinationDataMode } from '@/utils/destinationDataMode'
import {
  filterStandardPlans,
  stripDaysFromDestinationQuery,
} from '@/utils/destinationDataMode'
import type { DestinationPlansQuery } from '../../utils/destinationPlansQuery'

export type AvailableDestinationRow = Readonly<{
  country_code: string | null
  country_name: string | null
  flag_url?: string | null
}>

export type PlanApiItem = Readonly<{
  id?: number | null
  name?: string | null
  description?: string | null
  data_mb?: number | null
  data_label?: string | null
  validity_days?: number | null
  price?: string | number | null
  currency?: string | null
  plan_type?: string | null
  flag_url?: string | null
  region_name?: string | null
  airalo_package_type?: string | null
  is_featured?: boolean | null
  provider_name?: string | null
  coverage?: Array<{
    code?: string | null
    name?: string | null
    networks?: Array<{
      name?: string | null
      types?: string[] | null
    }> | null
  }> | null
  destinations?: Array<{
    country_code?: string | null
    country_name?: string | null
  }> | null
}>

type PlansResponse = Readonly<{
  data?: PlanApiItem[]
}>

export type LoadPlansForQueryOptions = Readonly<{
  dataMode: DestinationDataMode
  unlimitedMatrix?: boolean
}>

type DestinationsDataContextValue = Readonly<{
  availableDestinations: AvailableDestinationRow[]
  availableLoading: boolean
  activeCountryCode: string | null
  setActiveCountryCode: (countryCode: string | null) => void
  plansByQuery: Record<string, PlanApiItem[]>
  plansLoadingByQuery: Record<string, boolean>
  loadPlansForQuery: (
    query: DestinationPlansQuery,
    options: LoadPlansForQueryOptions
  ) => Promise<void>
}>

const DestinationsDataContext =
  createContext<DestinationsDataContextValue | null>(null)

function normalizeCountryCode(code: string): string {
  return code.toUpperCase() === 'UK' ? 'GB' : code.toUpperCase()
}

function normalizePlansQuery(
  query: DestinationPlansQuery
): DestinationPlansQuery {
  if (query.planType === 'local') {
    const countryCode = query.countryCode?.trim()
    if (!countryCode) return query
    return {
      planType: 'local',
      countryCode: normalizeCountryCode(countryCode),
      ...(typeof query.days === 'number' && query.days > 0
        ? { days: Math.trunc(query.days) }
        : null),
    }
  }

  const normalizeRegionName = (raw: string): string => {
    const trimmed = raw.trim()
    if (!trimmed) return ''
    const plusFixed = trimmed.replaceAll('+', ' ')
    if (plusFixed.includes('%')) {
      try {
        return decodeURIComponent(plusFixed).trim().replaceAll(/\s+/g, ' ')
      } catch {
        return plusFixed.trim().replaceAll(/\s+/g, ' ')
      }
    }
    return plusFixed.trim().replaceAll(/\s+/g, ' ')
  }

  return {
    planType: query.planType,
    // Keep region name as provided (backend expects real names like `Africa Safari`).
    region: normalizeRegionName(query.region ?? ''),
    ...(typeof query.days === 'number' && query.days > 0
      ? { days: Math.trunc(query.days) }
      : null),
  }
}

function plansQueryKey(query: DestinationPlansQuery): string {
  if (query.planType === 'local') {
    if (!query.countryCode?.trim()) return ''
    const d =
      typeof query.days === 'number' && query.days > 0
        ? `days=${query.days}`
        : ''
    return `local:${query.countryCode ?? ''}:${d}`
  }
  if (!query.region?.trim()) return ''
  const d =
    typeof query.days === 'number' && query.days > 0 ? `days=${query.days}` : ''
  return `${query.planType}:${query.region ?? ''}:${d}`
}

function buildPlansCacheKey(
  query: DestinationPlansQuery,
  opts: Readonly<{ dataMode: DestinationDataMode; unlimitedMatrix: boolean }>
): string {
  const base = plansQueryKey(query)
  if (!base) return ''
  const matrix = opts.unlimitedMatrix ? ':matrix' : ''
  return `${base}:dm=${opts.dataMode}${matrix}`
}

export function DestinationsDataProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { data: availableByType, isLoading: availableLoading } =
    useAvailableDestinationsByType()
  const [activeCountryCode, setActiveCountryCode] = useState<string | null>(
    null
  )
  const [plansByQuery, setPlansByQuery] = useState<
    Record<string, PlanApiItem[]>
  >({})
  const [plansLoadingByQuery, setPlansLoadingByQuery] = useState<
    Record<string, boolean>
  >({})
  const inFlightPlans = useRef<Record<string, Promise<void> | null>>({})
  const availableDestinations = useMemo<AvailableDestinationRow[]>(
    () => availableByType.local,
    [availableByType.local]
  )

  const loadPlansForQuery = useCallback(
    async (
      rawQuery: DestinationPlansQuery,
      loadOptions: LoadPlansForQueryOptions
    ) => {
      const normalized = normalizePlansQuery(rawQuery)
      const unlimitedMatrix = loadOptions.unlimitedMatrix === true
      const query = unlimitedMatrix
        ? stripDaysFromDestinationQuery(normalized)
        : normalized
      const effectiveMode: DestinationDataMode = loadOptions.dataMode
      const queryKey = buildPlansCacheKey(query, {
        dataMode: effectiveMode,
        unlimitedMatrix,
      })
      if (!queryKey) return
      if (plansByQuery[queryKey]) return
      const pendingTask = inFlightPlans.current[queryKey]
      if (pendingTask !== null && pendingTask !== undefined) {
        await pendingTask
        return
      }

      setPlansLoadingByQuery(prev => ({ ...prev, [queryKey]: true }))
      const task = (async () => {
        try {
          const params = new URLSearchParams({
            page: '1',
            limit: '100',
            is_featured: 'true',
          })
          if (effectiveMode === 'unlimited') {
            params.set('data', 'unlimited')
          }
          params.set('plan_type', query.planType)
          if (query.planType === 'local') {
            if (!query.countryCode) return
            params.set('country_code', query.countryCode)
            if (
              !unlimitedMatrix &&
              typeof query.days === 'number' &&
              query.days > 0
            ) {
              params.set('days', String(Math.trunc(query.days)))
            }
          } else {
            if (!query.region) return
            params.set('region', query.region)
            if (
              !unlimitedMatrix &&
              typeof query.days === 'number' &&
              query.days > 0
            ) {
              params.set('days', String(Math.trunc(query.days)))
            }
          }
          const res = await fetch(
            `${API_CONFIG.BASE_URL}/plans?${params.toString()}`
          )
          if (!res.ok) {
            setPlansByQuery(prev => ({ ...prev, [queryKey]: [] }))
            return
          }
          const payload = (await res.json()) as PlansResponse
          let rows: PlanApiItem[] = Array.isArray(payload.data)
            ? payload.data
            : []
          if (effectiveMode === 'standard') {
            rows = filterStandardPlans(rows)
          }
          setPlansByQuery(prev => ({
            ...prev,
            [queryKey]: rows,
          }))
        } catch {
          setPlansByQuery(prev => ({ ...prev, [queryKey]: [] }))
        } finally {
          setPlansLoadingByQuery(prev => ({ ...prev, [queryKey]: false }))
          inFlightPlans.current[queryKey] = null
        }
      })()

      inFlightPlans.current[queryKey] = task
      await task
    },
    [plansByQuery]
  )

  const setSharedActiveCountryCode = useCallback(
    (countryCode: string | null) => {
      if (!countryCode) {
        setActiveCountryCode(null)
        return
      }
      const normalized = normalizeCountryCode(countryCode)
      setActiveCountryCode(normalized)
      setLastBrowsedCountryCode(normalized)
    },
    []
  )

  const value = useMemo<DestinationsDataContextValue>(
    () => ({
      availableDestinations,
      availableLoading,
      activeCountryCode,
      setActiveCountryCode: setSharedActiveCountryCode,
      plansByQuery,
      plansLoadingByQuery,
      loadPlansForQuery,
    }),
    [
      availableDestinations,
      availableLoading,
      activeCountryCode,
      setSharedActiveCountryCode,
      plansByQuery,
      plansLoadingByQuery,
      loadPlansForQuery,
    ]
  )

  return (
    <DestinationsDataContext.Provider value={value}>
      {children}
    </DestinationsDataContext.Provider>
  )
}

function useDestinationsDataContext(): DestinationsDataContextValue {
  const ctx = useContext(DestinationsDataContext)
  if (!ctx) {
    throw new Error(
      'useDestinationsDataContext must be used within DestinationsDataProvider'
    )
  }
  return ctx
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAvailableDestinationsData(): Readonly<{
  rows: AvailableDestinationRow[]
  isLoading: boolean
}> {
  const { availableDestinations, availableLoading } =
    useDestinationsDataContext()
  return { rows: availableDestinations, isLoading: availableLoading }
}

export type UsePlansDataOptions = Readonly<{
  unlimitedMatrix?: boolean
  enabled?: boolean
}>

// eslint-disable-next-line react-refresh/only-export-components
export function usePlansData(
  query: DestinationPlansQuery,
  dataMode: DestinationDataMode,
  opts?: UsePlansDataOptions
): Readonly<{
  plans: PlanApiItem[]
  isLoading: boolean
}> {
  const enabled = opts?.enabled !== false
  const unlimitedMatrix = opts?.unlimitedMatrix === true
  const normalized = normalizePlansQuery(query)
  const queryForKey = unlimitedMatrix
    ? stripDaysFromDestinationQuery(normalized)
    : normalized
  const queryKey = enabled
    ? buildPlansCacheKey(queryForKey, {
        dataMode,
        unlimitedMatrix,
      })
    : ''
  const { plansByQuery, plansLoadingByQuery, loadPlansForQuery } =
    useDestinationsDataContext()

  useEffect(() => {
    if (!enabled || !queryKey) return
    void loadPlansForQuery(normalized, {
      dataMode,
      unlimitedMatrix,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey, dataMode, unlimitedMatrix, enabled, loadPlansForQuery])

  return {
    plans: enabled ? (plansByQuery[queryKey] ?? []) : [],
    isLoading: enabled ? (plansLoadingByQuery[queryKey] ?? false) : false,
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export function useActiveDestinationCountry(urlCountryCode: string): Readonly<{
  countryCode: string
  setActiveCountryCode: (countryCode: string | null) => void
}> {
  const normalizedUrl = normalizeCountryCode(urlCountryCode)
  const { activeCountryCode, setActiveCountryCode } =
    useDestinationsDataContext()
  return {
    countryCode: activeCountryCode ?? normalizedUrl,
    setActiveCountryCode,
  }
}
