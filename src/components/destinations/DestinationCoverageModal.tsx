'use client'

import CloseIcon from '@mui/icons-material/Close'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'

import type { PlanApiItem } from '@/components/destinations/DestinationsDataProvider'
import { API_CONFIG } from '@/config/api.config'

type CoverageNetwork = Readonly<{
  name?: string | null
  types?: string[] | null
}>

type CoverageArea = Readonly<{
  code?: string | null
  name?: string | null
  networks?: CoverageNetwork[] | null
}>

type CoverageResponse = Readonly<{
  success?: boolean
  data?: CoverageArea[] | null
}>

type PlanDestination = Readonly<{
  country_code: string
  country_name: string
  flag_url: string | null
}>

type PlanDestinationsResponse = Readonly<{
  success?: boolean
  data?: PlanDestination[] | null
}>

type DestinationCoverageModalProps = Readonly<{
  open: boolean
  onClose: () => void
  plan: PlanApiItem | null
}>

function normalizeCountryCode(value: string | null | undefined): string {
  const raw = (value ?? '').trim()
  if (!raw) return ''
  const upper = raw.toUpperCase()
  return upper === 'UK' ? 'GB' : upper
}

function resolveFlagSrc(url: string): string {
  const trimmed = url.trim()
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  try {
    const api = new URL(API_CONFIG.BASE_URL)
    return new URL(trimmed, `${api.origin}/`).toString()
  } catch {
    return trimmed
  }
}

export default function DestinationCoverageModal({
  open,
  onClose,
  plan,
}: DestinationCoverageModalProps) {
  const SHOW_SEARCH_MIN_COUNTRIES = 6
  const [coverage, setCoverage] = useState<CoverageArea[]>([])
  const [planDestinations, setPlanDestinations] = useState<PlanDestination[]>(
    []
  )
  const [searchValue, setSearchValue] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const next = searchValue.trim()
    const t = setTimeout(() => setDebouncedSearch(next), 300)
    return () => clearTimeout(t)
  }, [open, searchValue])

  useEffect(() => {
    if (!open) return
    if (typeof plan?.id !== 'number') {
      setCoverage([])
      setPlanDestinations([])
      setSearchValue('')
      setDebouncedSearch('')
      setError(null)
      setIsLoading(false)
      setIsSearching(false)
      setHasLoadedOnce(false)
      return
    }

    const controller = new AbortController()
    setIsLoading(!hasLoadedOnce)
    setIsSearching(hasLoadedOnce)
    setError(null)
    ;(async () => {
      try {
        const q = debouncedSearch
          ? `?q=${encodeURIComponent(debouncedSearch)}`
          : ''
        const [coverageRes, destinationsRes] = await Promise.all([
          fetch(`${API_CONFIG.BASE_URL}/plans/${plan.id}/coverage`, {
            signal: controller.signal,
          }),
          fetch(`${API_CONFIG.BASE_URL}/plans/${plan.id}/destinations${q}`, {
            signal: controller.signal,
          }),
        ])

        if (!coverageRes.ok && !destinationsRes.ok) {
          setError('Unable to load coverage information right now.')
          setCoverage([])
          setPlanDestinations([])
          return
        }

        if (coverageRes.ok) {
          const payload = (await coverageRes.json()) as CoverageResponse
          setCoverage(Array.isArray(payload.data) ? payload.data : [])
        } else {
          setCoverage([])
        }

        if (destinationsRes.ok) {
          const payload =
            (await destinationsRes.json()) as PlanDestinationsResponse
          setPlanDestinations(Array.isArray(payload.data) ? payload.data : [])
        } else {
          setPlanDestinations([])
        }
      } catch {
        setError('Unable to load coverage information right now.')
        setCoverage([])
        setPlanDestinations([])
      } finally {
        setIsLoading(false)
        setIsSearching(false)
        setHasLoadedOnce(true)
      }
    })()

    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, plan?.id, debouncedSearch])

  const mergedCountries = useMemo(() => {
    const byCode = new Map<
      string,
      { code: string; coverage?: CoverageArea; destination?: PlanDestination }
    >()

    for (const area of coverage) {
      const code = normalizeCountryCode(area.code)
      if (!code) continue
      byCode.set(code, { code, coverage: area })
    }

    for (const dest of planDestinations) {
      const code = normalizeCountryCode(dest.country_code)
      if (!code) continue
      const prev = byCode.get(code)
      byCode.set(code, { code, coverage: prev?.coverage, destination: dest })
    }

    const list = Array.from(byCode.values()).map(item => {
      const name =
        item.destination?.country_name?.trim() ||
        item.coverage?.name?.trim() ||
        item.code
      const flagUrl = item.destination?.flag_url ?? null
      const networks = Array.isArray(item.coverage?.networks)
        ? (item.coverage?.networks ?? [])
        : []
      return { ...item, name, flagUrl, networks }
    })

    return list.sort((a, b) => a.name.localeCompare(b.name))
  }, [coverage, planDestinations])

  const filteredCountries = useMemo(() => {
    if (!debouncedSearch) return mergedCountries
    const allowed = new Set(
      planDestinations.map(d => normalizeCountryCode(d.country_code))
    )
    if (allowed.size === 0) return []
    return mergedCountries.filter(c => allowed.has(c.code))
  }, [debouncedSearch, mergedCountries, planDestinations])

  const hasAnyData = filteredCountries.length > 0
  const showSearch = Boolean(
    mergedCountries.length >= SHOW_SEARCH_MIN_COUNTRIES ||
    searchValue.length > 0
  )

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='sm'
      scroll='paper'
      sx={{
        '& .MuiDialog-paper': {
          display: 'flex',
          flexDirection: 'column',
          maxHeight: 'calc(100vh - 64px)',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pr: 1.5,
          flexShrink: 0,
        }}
      >
        Coverage
        <IconButton size='small' onClick={onClose} aria-label='Close coverage'>
          <CloseIcon fontSize='small' />
        </IconButton>
      </DialogTitle>
      <DialogContent
        dividers
        sx={{
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          flex: '1 1 auto',
          minHeight: 0,
        }}
      >
        {showSearch && (
          <div className='space-y-2 shrink-0'>
            <TextField
              fullWidth
              size='small'
              value={searchValue}
              onChange={e => setSearchValue(e.target.value)}
              placeholder='Search destination'
            />
            {isSearching && (
              <p className='text-[12px] text-[#6B7280]'>Searching…</p>
            )}
          </div>
        )}

        <div className='min-h-0 flex-1 overflow-y-auto pr-1'>
          {(() => {
            if (isLoading) {
              return (
                <p className='text-[14px] text-[#5B5D63]'>
                  Loading coverage information...
                </p>
              )
            }
            if (error) {
              return <p className='text-[14px] text-[#B42318]'>{error}</p>
            }
            return (
              <div className='space-y-3'>
                {!hasAnyData ? (
                  <p className='text-[14px] text-[#5B5D63]'>
                    Coverage information is not available for this plan yet.
                  </p>
                ) : (
                  filteredCountries.map((country, idx) => (
                    <div
                      key={`${country.code ?? 'cov'}-${idx}`}
                      className='rounded-[12px] border border-[#E5E7EB] p-4 bg-white'
                    >
                      <div className='flex items-start justify-between gap-3'>
                        <div className='min-w-0 flex items-start gap-3'>
                          {country.flagUrl ? (
                            <img
                              src={resolveFlagSrc(country.flagUrl)}
                              alt=''
                              className='w-9 h-9 rounded-full object-cover border border-[#EEF2F7] bg-[#F3F4F6] shrink-0'
                            />
                          ) : (
                            <div className='w-9 h-9 rounded-full border border-[#EEF2F7] bg-[#F8FAFC] shrink-0' />
                          )}
                          <div className='min-w-0'>
                            <p className='text-[15px] font-semibold text-[#2C2D30] leading-[1.2]'>
                              {country.name || country.code || 'Coverage Area'}
                            </p>
                            {country.code && (
                              <p className='mt-0.5 text-[12px] text-[#6B7280]'>
                                Code: {country.code}
                              </p>
                            )}
                            {!country.coverage && (
                              <p className='mt-1 text-[12px] text-[#6B7280]'>
                                Coverage details are not available.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {country.networks.length > 0 ? (
                        <div className='mt-3 grid grid-cols-1 gap-2'>
                          {country.networks.map((network, nIdx) => {
                            const types = Array.isArray(network.types)
                              ? network.types.filter(Boolean)
                              : []
                            return (
                              <div
                                key={`${network.name ?? 'network'}-${nIdx}`}
                                className='rounded-[10px] border border-[#EEF2F7] bg-[#F8FAFC] px-3 py-2'
                              >
                                <div className='flex items-center justify-between gap-2'>
                                  <p className='text-[13px] font-medium text-[#111827]'>
                                    {network.name ?? 'Network'}
                                  </p>
                                  {types.length > 0 && (
                                    <span className='text-[11px] font-semibold leading-none text-[#0F766E] bg-[#CCFBF1] px-2 py-1 rounded-full'>
                                      {types.join(', ')}
                                    </span>
                                  )}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <p className='mt-3 text-[13px] text-[#6B7280]'>
                          Network details are not available.
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )
          })()}
        </div>
      </DialogContent>
    </Dialog>
  )
}
