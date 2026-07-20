'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'

import { API_CONFIG } from '@/config/api.config'
import { dedupeLocalDestinationRows } from '@/utils/dedupeLocalDestinations'

export type AvailableDestinationLocalRow = Readonly<{
  country_code: string | null
  country_name: string | null
  flag_url?: string | null
}>

export type AvailableDestinationRegionRow = Readonly<{
  region_name: string | null
  flag_url?: string | null
}>

export type AvailableDestinationsByType = Readonly<{
  local: AvailableDestinationLocalRow[]
  regional: AvailableDestinationRegionRow[]
  global: AvailableDestinationRegionRow[]
}>

type AvailableDestinationsPayload = Readonly<{
  data?: Partial<AvailableDestinationsByType>
}> &
  Partial<AvailableDestinationsByType>

function unwrapLists(
  payload: AvailableDestinationsPayload
): AvailableDestinationsByType {
  const root = payload.data ?? payload
  return {
    local: dedupeLocalDestinationRows(
      Array.isArray(root.local) ? root.local : []
    ),
    regional: Array.isArray(root.regional) ? root.regional : [],
    global: Array.isArray(root.global) ? root.global : [],
  }
}

type AvailableDestinationsContextValue = Readonly<{
  data: AvailableDestinationsByType
  isLoading: boolean
}>

const AvailableDestinationsContext =
  createContext<AvailableDestinationsContextValue | null>(null)

let cachedAvailable: AvailableDestinationsByType | null = null
let cachedPromise: Promise<AvailableDestinationsByType> | null = null

async function fetchAvailableDestinations(): Promise<AvailableDestinationsByType> {
  const res = await fetch(`${API_CONFIG.BASE_URL}/plans/destinations/available`)
  if (!res.ok) {
    return { local: [], regional: [], global: [] }
  }
  const payload = (await res.json()) as AvailableDestinationsPayload
  return unwrapLists(payload)
}

export function AvailableDestinationsProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [data, setData] = useState<AvailableDestinationsByType>({
    local: [],
    regional: [],
    global: [],
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isActive = true
    if (cachedAvailable) {
      setData(cachedAvailable)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    const task =
      cachedPromise ??
      (cachedPromise = fetchAvailableDestinations().finally(() => {
        cachedPromise = null
      }))

    task
      .then(next => {
        cachedAvailable = next
        if (!isActive) return
        setData(next)
      })
      .catch(() => {
        if (!isActive) return
        setData({ local: [], regional: [], global: [] })
      })
      .finally(() => {
        if (!isActive) return
        setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [])

  const value = useMemo<AvailableDestinationsContextValue>(
    () => ({ data, isLoading }),
    [data, isLoading]
  )

  return (
    <AvailableDestinationsContext.Provider value={value}>
      {children}
    </AvailableDestinationsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAvailableDestinationsByType(): AvailableDestinationsContextValue {
  const ctx = useContext(AvailableDestinationsContext)
  if (!ctx) {
    throw new Error(
      'useAvailableDestinationsByType must be used within AvailableDestinationsProvider'
    )
  }
  return ctx
}
