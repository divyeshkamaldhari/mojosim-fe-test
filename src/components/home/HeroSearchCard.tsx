'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Autocomplete,
  Box,
  Button,
  InputAdornment,
  TextField,
  Tooltip,
} from '@mui/material'
import dayjs from 'dayjs'

import { PATH_LIST } from '@/constants/pathlist'
import { useRouter } from '@/i18n/routing'
import { API_CONFIG } from '@/config/api.config'
import { DESTINATION_DAYS_PARAM } from '@/utils/destinationCountry'
import { dedupeLocalDestinationRows } from '@/utils/dedupeLocalDestinations'
import {
  countryNameToSlug,
  buildPackageSlug,
  REGION_URL_PREFIX,
} from '@/utils/destinationSlug'
import { setLastBrowsedCountryCode } from '@/app/lib/resolved-country-storage'
import { useAvailableDestinationsByType } from '@/components/shared/AvailableDestinationsProvider'
import { DestinationFlagBadge } from '@/components/shared/DestinationFlag'

type HeroSearchDestination = Readonly<{
  name: string
  code: string
  flagUrl: string | null
}>

type HeroSearchCardProps = Readonly<{
  title: string
  destinationPlaceholder: string
  daysPlaceholder: string
  searchLabel: string
  searchTargetPath?: string
  initialCountryCode?: string
  initialDestinationQuery?: string
  initialStartDate?: string
  initialEndDate?: string
}>

const heroSearchOutlinedRootSx = {
  borderRadius: '12px',
  backgroundColor: 'transparent',
  fontSize: '15px',
  height: '56px',
  color: '#2C2C2C',
  '& .MuiInputAdornment-root.MuiInputAdornment-positionStart': {
    marginRight: '12px',
    maxHeight: 'none',
    alignSelf: 'center',
    '&.MuiInputAdornment-outlined': {
      alignItems: 'center',
    },
  },
  '& fieldset': {
    borderColor: '#B4BABA',
  },
  '&:hover fieldset': {
    borderColor: '#B4BABA',
  },
  '&.Mui-focused fieldset': {
    borderColor: '#111827',
  },
} as const

type HeroFieldStartAdornmentProps = Readonly<{
  children: ReactNode
}>

type AvailableDestinationsResponse = {
  success?: boolean
  data?: {
    local?: Array<{
      country_code: string | null
      country_name: string | null
      flag_url?: string | null
    }>
  }
}

type PlansResponse = {
  success?: boolean
  data?: Array<{ validity_days?: number | null; name?: string | null }>
}

const HERO_DESTINATION_SEARCH_DEBOUNCE_MS = 300

function heroDestinationLabel(option: HeroSearchDestination): string {
  return option.name
}

function mapAvailableLocalDestinations(
  payload: AvailableDestinationsResponse
): HeroSearchDestination[] {
  const localRows = Array.isArray(payload.data?.local) ? payload.data.local : []

  return dedupeLocalDestinationRows(localRows).flatMap(row => {
    const code = row.country_code?.trim().toUpperCase()
    const name = row.country_name?.trim()
    if (!code || !name) return []
    return [
      {
        code,
        name,
        flagUrl: row.flag_url?.trim() || null,
      },
    ]
  })
}

function mapPlanValidityDays(payload: PlansResponse): number[] {
  const rows = Array.isArray(payload.data) ? payload.data : []
  const values = new Set<number>()

  for (const row of rows) {
    const days =
      typeof row.validity_days === 'number' ? Math.trunc(row.validity_days) : 0
    if (days > 0) values.add(days)
  }

  const sorted = [...values].sort((a, b) => a - b)
  return sorted
}

function HeroFieldStartAdornment({ children }: HeroFieldStartAdornmentProps) {
  return (
    <InputAdornment
      position='start'
      disableTypography
      sx={{
        m: 0,
        p: 0,
        height: 'auto',
        alignItems: 'center',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <Box
          sx={{
            width: 24,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {children}
        </Box>
        <Box
          component='span'
          aria-hidden
          sx={{
            width: '1px',
            height: '22px',
            bgcolor: '#2C2C2C',
            flexShrink: 0,
          }}
        />
      </Box>
    </InputAdornment>
  )
}

function daysFromYmdRange(
  start: string | undefined,
  end: string | undefined
): number | null {
  if (!start || !end) return null
  const startDate = dayjs(start).startOf('day')
  const endDate = dayjs(end).startOf('day')
  if (!startDate.isValid() || !endDate.isValid()) return null
  const diff = endDate.diff(startDate, 'day') + 1
  return diff > 0 ? diff : null
}

export default function HeroSearchCard({
  title,
  destinationPlaceholder,
  daysPlaceholder,
  searchLabel,
  searchTargetPath = '/destinations',
  initialCountryCode,
  initialDestinationQuery,
  initialStartDate,
  initialEndDate,
}: HeroSearchCardProps) {
  const router = useRouter()
  const destinationInputRef = useRef<HTMLInputElement | null>(null)
  const { data: availableByType, isLoading: availableLoading } =
    useAvailableDestinationsByType()
  const [destinationOptions, setDestinationOptions] = useState<
    HeroSearchDestination[]
  >([])
  const [validityDaysOptions, setValidityDaysOptions] = useState<number[]>([])
  const [daysLoading, setDaysLoading] = useState(false)

  const [selectedDestination, setSelectedDestination] =
    useState<HeroSearchDestination | null>(null)
  const [destinationInput, setDestinationInput] = useState('')
  const [selectedValidityDays, setSelectedValidityDays] = useState<
    number | null
  >(null)
  const [destinationTypeaheadQuery, setDestinationTypeaheadQuery] = useState('')
  const [debouncedDestinationQuery, setDebouncedDestinationQuery] = useState('')

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedDestinationQuery(destinationTypeaheadQuery)
    }, HERO_DESTINATION_SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(id)
  }, [destinationTypeaheadQuery])

  useEffect(() => {
    if (availableLoading) return
    const controller = new AbortController()
    const run = async (): Promise<void> => {
      if (!debouncedDestinationQuery) {
        const payload: AvailableDestinationsResponse = {
          data: {
            local: availableByType.local.map(r => ({
              country_code: r.country_code,
              country_name: r.country_name,
              flag_url: r.flag_url,
            })),
          },
        }
        if (!controller.signal.aborted) {
          setDestinationOptions(mapAvailableLocalDestinations(payload))
        }
        return
      }
      try {
        const params = new URLSearchParams({ q: debouncedDestinationQuery })
        const res = await fetch(
          `${API_CONFIG.BASE_URL}/plans/destinations/available?${params.toString()}`,
          { signal: controller.signal }
        )
        if (!res.ok) {
          if (!controller.signal.aborted) setDestinationOptions([])
          return
        }
        const payload = (await res.json()) as AvailableDestinationsResponse
        if (!controller.signal.aborted) {
          setDestinationOptions(mapAvailableLocalDestinations(payload))
        }
      } catch {
        if (!controller.signal.aborted) setDestinationOptions([])
      }
    }
    void run()
    return () => controller.abort()
  }, [debouncedDestinationQuery, availableByType.local, availableLoading])

  useEffect(() => {
    if (!selectedDestination?.code) {
      setValidityDaysOptions([])
      setSelectedValidityDays(null)
      setDaysLoading(false)
      return
    }

    const controller = new AbortController()
    setDaysLoading(true)
    ;(async () => {
      try {
        const params = new URLSearchParams({
          page: '1',
          limit: '100',
          data: 'unlimited',
          is_featured: 'true',
          plan_type: 'local',
          country_code: selectedDestination.code,
        })

        const res = await fetch(
          `${API_CONFIG.BASE_URL}/plans?${params.toString()}`,
          {
            signal: controller.signal,
          }
        )
        if (!res.ok) {
          setValidityDaysOptions([])
          setSelectedValidityDays(null)
          return
        }

        const payload = (await res.json()) as PlansResponse
        const nextOptions = mapPlanValidityDays(payload)
        setValidityDaysOptions(nextOptions)

        const fromRange = daysFromYmdRange(initialStartDate, initialEndDate)
        setSelectedValidityDays(() => {
          if (fromRange !== null && nextOptions.includes(fromRange)) {
            return fromRange
          }
          return nextOptions[0] ?? null
        })
      } catch {
        setValidityDaysOptions([])
        setSelectedValidityDays(null)
      } finally {
        if (!controller.signal.aborted) {
          setDaysLoading(false)
        }
      }
    })()

    return () => controller.abort()
  }, [selectedDestination?.code, initialStartDate, initialEndDate])

  useEffect(() => {
    if (initialCountryCode) {
      const opt = destinationOptions.find(d => d.code === initialCountryCode)
      if (opt) {
        setSelectedDestination(opt)
        setDestinationInput(opt.name)
      }
    } else if (initialDestinationQuery) {
      setDestinationInput(initialDestinationQuery)
      const match = destinationOptions.find(
        d => d.name.toLowerCase() === initialDestinationQuery.toLowerCase()
      )
      setSelectedDestination(match ?? null)
    }
    const initialDays = daysFromYmdRange(initialStartDate, initialEndDate)
    if (initialDays !== null) {
      setSelectedValidityDays(initialDays)
    }
  }, [
    destinationOptions,
    initialCountryCode,
    initialDestinationQuery,
    initialStartDate,
    initialEndDate,
  ])

  const hasSelectedCountry = Boolean(selectedDestination?.code)
  const hasSelectedPlan =
    selectedValidityDays !== null &&
    selectedValidityDays > 0 &&
    validityDaysOptions.includes(selectedValidityDays)
  const canSearch = hasSelectedCountry && hasSelectedPlan

  const navigateWithSearchQuery = () => {
    if (!canSearch || !selectedDestination) return

    const base = searchTargetPath.replace(/\/$/, '') || PATH_LIST.DESTINATIONS
    const slug = countryNameToSlug(selectedDestination.name)
    const countryPath =
      base === PATH_LIST.DESTINATIONS.replace(/\/$/, '')
        ? `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}${slug}`
        : `${base}/${REGION_URL_PREFIX}${slug}`

    const packagePath =
      selectedValidityDays !== null
        ? buildPackageSlug(slug, selectedValidityDays)
        : null

    const daysQuery =
      selectedValidityDays !== null
        ? `?${DESTINATION_DAYS_PARAM}=${selectedValidityDays}`
        : ''

    router.push(
      `${packagePath ? `${countryPath}/${packagePath}` : countryPath}${daysQuery}`
    )
  }

  return (
    <div className='w-full max-w-[418px] relative overflow-hidden'>
      <h2 className='font-semibold text-[18px] leading-none tracking-[0] text-black mb-[18px]'>
        {title}
      </h2>

      <div className='flex flex-col gap-5'>
        {/* Destination autocomplete */}
        <Autocomplete
          options={destinationOptions}
          value={selectedDestination ?? null}
          filterSelectedOptions={destinationTypeaheadQuery.trim().length === 0}
          onChange={(_, value) => {
            if (value === null || typeof value === 'string') {
              setSelectedDestination(null)
              setValidityDaysOptions([])
              setSelectedValidityDays(null)
            } else {
              setSelectedDestination(value)
              setLastBrowsedCountryCode(value.code)
            }
          }}
          inputValue={destinationInput ?? ''}
          onInputChange={(_, value, reason) => {
            if (reason === 'input') {
              setDestinationTypeaheadQuery(value.trim())
            }
            if (reason === 'reset') {
              setDestinationTypeaheadQuery('')
            }
            setDestinationInput(value)
            if (value.trim() === '') {
              setSelectedDestination(null)
              setValidityDaysOptions([])
              setSelectedValidityDays(null)
            }
          }}
          freeSolo
          filterOptions={options => options}
          getOptionLabel={option =>
            typeof option === 'string' ? option : heroDestinationLabel(option)
          }
          renderInput={params => (
            <TextField
              {...params}
              placeholder={destinationPlaceholder}
              fullWidth
              size='small'
              inputRef={destinationInputRef}
              className='hero-search-card-destination-input'
              slotProps={{
                input: {
                  ...params.InputProps,
                  startAdornment: (
                    <HeroFieldStartAdornment>
                      <svg
                        xmlns='http://www.w3.org/2000/svg'
                        width='22'
                        height='22'
                        viewBox='0 0 22 22'
                        fill='none'
                      >
                        <path
                          d='M10.7583 19.3169C10.786 19.3541 10.8218 19.3844 10.863 19.4055C10.9042 19.4266 10.9497 19.4379 10.996 19.4386H11C11.0456 19.4386 11.0906 19.4282 11.1316 19.4082C11.1726 19.3882 11.2085 19.3592 11.2367 19.3232C11.4855 19.0058 17.3296 11.4945 17.3296 6.73736C17.3296 5.05863 16.6628 3.44866 15.4757 2.26162C14.2887 1.07459 12.6787 0.407715 11 0.407715C9.32126 0.407715 7.7113 1.07459 6.52426 2.26162C5.33722 3.44866 4.67035 5.05863 4.67035 6.73736C4.67035 8.55923 5.69833 11.2345 7.72611 14.6883C9.22418 17.2399 10.7432 19.2964 10.7583 19.3169ZM11 1.00928C12.5187 1.01096 13.9747 1.61502 15.0486 2.68891C16.1224 3.76281 16.7264 5.21883 16.7281 6.73753C16.7281 10.7541 12.1259 17.1392 11.0062 18.633C9.89999 17.0815 5.27191 10.3792 5.27191 6.73753C5.27355 5.21883 5.87756 3.76281 6.95143 2.68891C8.02529 1.61502 9.4813 1.01096 11 1.00928Z'
                          fill='#2C2C2C'
                        />
                        <path
                          d='M14.6386 6.73752C14.6386 6.01787 14.4252 5.31437 14.0254 4.71598C13.6257 4.11759 13.0574 3.6512 12.3925 3.37578C11.7277 3.10035 10.9961 3.02827 10.2902 3.16865C9.58441 3.30903 8.93605 3.65556 8.42717 4.16442C7.91829 4.67328 7.57173 5.32161 7.43132 6.02743C7.29091 6.73326 7.36295 7.46486 7.63835 8.12974C7.91374 8.79462 8.38011 9.3629 8.97847 9.76272C9.57684 10.1625 10.2803 10.3759 11 10.3759C11.9646 10.3749 12.8895 9.99123 13.5716 9.30913C14.2538 8.62702 14.6375 7.70219 14.6386 6.73752ZM11 9.77438C10.3993 9.77438 9.81212 9.59626 9.31268 9.26254C8.81324 8.92882 8.42398 8.45449 8.19412 7.89953C7.96426 7.34458 7.90412 6.73392 8.02132 6.14479C8.13852 5.55566 8.42779 5.01451 8.85254 4.58978C9.27729 4.16505 9.81846 3.87582 10.4076 3.75865C10.9967 3.64149 11.6074 3.70166 12.1623 3.93155C12.7173 4.16144 13.1916 4.55073 13.5253 5.05019C13.859 5.54965 14.0371 6.13685 14.037 6.73752C14.0361 7.54268 13.7158 8.31459 13.1464 8.88391C12.5771 9.45323 11.8051 9.77347 11 9.77438Z'
                          fill='#2C2C2C'
                        />
                        <path
                          d='M14.0669 17.3879C13.9887 17.3802 13.9106 17.4034 13.8493 17.4525C13.7879 17.5016 13.7483 17.5728 13.7387 17.6508C13.7291 17.7288 13.7505 17.8074 13.7981 17.8699C13.8458 17.9324 13.916 17.9738 13.9937 17.9852C16.5834 18.303 17.4212 18.9025 17.4212 19.1429C17.4212 19.5945 15.1549 20.4733 11 20.4733C6.84509 20.4733 4.57875 19.5938 4.57875 19.1429C4.57875 18.8851 5.40048 18.3576 7.60598 18.0386C7.68337 18.0255 7.75256 17.9826 7.79878 17.9191C7.845 17.8557 7.86459 17.7767 7.85338 17.699C7.84217 17.6213 7.80104 17.551 7.73876 17.5032C7.67649 17.4554 7.598 17.4338 7.52004 17.4431C5.90442 17.677 3.97736 18.1615 3.97736 19.1429C3.97736 20.5604 8.17712 21.0748 11.0002 21.0748C13.8232 21.0748 18.023 20.5604 18.023 19.1429C18.0228 18.0385 15.5444 17.5694 14.0669 17.3879Z'
                          fill='#2C2C2C'
                        />
                      </svg>
                    </HeroFieldStartAdornment>
                  ),
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': heroSearchOutlinedRootSx,
              }}
            />
          )}
          renderOption={(props, option) => (
            <li {...props} key={option.code}>
              <span className='flex w-full items-center gap-3'>
                <DestinationFlagBadge
                  countryCode={option.code}
                  flagUrl={option.flagUrl}
                  label={option.name}
                />
                <span className='min-w-0 truncate'>
                  {heroDestinationLabel(option)}
                </span>
              </span>
            </li>
          )}
        />

        {/* Days dropdown from /plans validity_days */}
        <Tooltip
          title='Select a location first to see available days.'
          placement='top'
          arrow
          disableHoverListener={hasSelectedCountry}
          disableFocusListener={hasSelectedCountry}
          disableTouchListener={hasSelectedCountry}
        >
          <Box
            sx={{
              cursor: !hasSelectedCountry ? 'pointer' : 'default',
            }}
            onClick={() => {
              if (hasSelectedCountry) return
              destinationInputRef.current?.focus()
            }}
          >
            <Autocomplete
              options={validityDaysOptions}
              value={selectedValidityDays ?? null}
              onChange={(_, value) => {
                if (value === null) return
                setSelectedValidityDays(value)
              }}
              disabled={
                !hasSelectedCountry ||
                daysLoading ||
                validityDaysOptions.length === 0
              }
              noOptionsText='No plans available for selected destination'
              getOptionLabel={option =>
                `${option} day${option === 1 ? '' : 's'}`
              }
              forcePopupIcon={false}
              popupIcon={null}
              renderInput={params => (
                <TextField
                  {...params}
                  fullWidth
                  size='small'
                  className='hero-search-card-calendar-input'
                  placeholder={
                    !hasSelectedCountry
                      ? daysPlaceholder
                      : daysLoading
                        ? 'Loading…'
                        : validityDaysOptions.length === 0
                          ? 'No plans available'
                          : daysPlaceholder
                  }
                  slotProps={{
                    input: {
                      ...params.InputProps,
                      startAdornment: (
                        <HeroFieldStartAdornment>
                          <svg
                            xmlns='http://www.w3.org/2000/svg'
                            width='23'
                            height='22'
                            viewBox='0 0 23 22'
                            fill='none'
                          >
                            <path
                              d='M19.0091 2.08171H18.4057V1.41735C18.4057 0.636029 17.7696 0 16.9883 0H16.553C15.7717 0 15.1357 0.636029 15.1357 1.41735V2.08171H6.83415V1.41735C6.83415 0.636029 6.19812 0 5.4168 0H4.98152C4.2002 0 3.56417 0.636029 3.56417 1.41735V2.08171H3.0023C1.34681 2.08171 0 3.42853 0 5.08401V18.9977C0 20.6532 1.34681 22 3.0023 22H19.0091C20.6646 22 22.0114 20.6532 22.0114 18.9977V5.08401C22.0114 3.42853 20.6646 2.08171 19.0091 2.08171ZM15.8585 1.41735C15.8585 1.03453 16.1696 0.723445 16.5524 0.723445H16.9877C17.3705 0.723445 17.6816 1.03453 17.6816 1.41735V3.67993C17.6816 4.06275 17.3705 4.37383 16.9877 4.37383H16.5524C16.1696 4.37383 15.8585 4.06275 15.8585 3.67993V1.41735ZM4.28702 1.41735C4.28702 1.03453 4.5987 0.723445 4.98092 0.723445H5.41619C5.79902 0.723445 6.1101 1.03453 6.1101 1.41735V3.67993C6.1101 4.06275 5.79902 4.37383 5.41619 4.37383H4.98092C4.5981 4.37383 4.28702 4.06275 4.28702 3.67993V1.41735ZM3.0017 2.80516H3.56357V3.67932C3.56357 4.46064 4.1996 5.09667 4.98092 5.09667H5.41619C6.19751 5.09667 6.83354 4.46064 6.83354 3.67932V2.80516H15.1351V3.67932C15.1351 4.46064 15.7711 5.09667 16.5524 5.09667H16.9877C17.769 5.09667 18.4051 4.46064 18.4051 3.67932V2.80516H19.0085C20.2655 2.80516 21.2874 3.82763 21.2874 5.08401V8.0429H0.722843V5.08401C0.722843 3.82703 1.74531 2.80516 3.0017 2.80516ZM19.0091 21.2771H3.0017C1.74471 21.2771 0.722843 20.2547 0.722843 18.9983V8.76635H21.288V18.9977C21.288 20.2547 20.2655 21.2765 19.0091 21.2765V21.2771Z'
                              fill='#2C2C2C'
                            />
                            <path
                              d='M7.30259 10.5744H4.42328C4.22373 10.5744 4.06155 10.7366 4.06155 10.9361V13.8154C4.06155 14.015 4.22373 14.1772 4.42328 14.1772H7.30259C7.50214 14.1772 7.66431 14.015 7.66431 13.8154V10.9361C7.66431 10.7366 7.50214 10.5744 7.30259 10.5744ZM6.94087 13.4537H4.785V11.2978H6.94087V13.4537Z'
                              fill='#2C2C2C'
                            />
                            <path
                              d='M12.4451 10.5744H9.56576C9.36621 10.5744 9.20404 10.7366 9.20404 10.9361V13.8154C9.20404 14.015 9.36621 14.1772 9.56576 14.1772H12.4451C12.6446 14.1772 12.8068 14.015 12.8068 13.8154V10.9361C12.8068 10.7366 12.6446 10.5744 12.4451 10.5744ZM12.0834 13.4537H9.92749V11.2978H12.0834V13.4537Z'
                              fill='#2C2C2C'
                            />
                            <path
                              d='M14.6805 14.1772H17.5598C17.7594 14.1772 17.9215 14.015 17.9215 13.8154V10.9361C17.9215 10.7366 17.7594 10.5744 17.5598 10.5744H14.6805C14.481 10.5744 14.3188 10.7366 14.3188 10.9361V13.8154C14.3188 14.015 14.481 14.1772 14.6805 14.1772ZM15.0422 11.2978H17.1981V13.4537H15.0422V11.2978Z'
                              fill='#2C2C2C'
                            />
                            <path
                              d='M7.30259 15.2936H4.42328C4.22373 15.2936 4.06155 15.4558 4.06155 15.6554V18.5347C4.06155 18.7342 4.22373 18.8964 4.42328 18.8964H7.30259C7.50214 18.8964 7.66431 18.7342 7.66431 18.5347V15.6554C7.66431 15.4558 7.50214 15.2936 7.30259 15.2936ZM6.94087 18.173H4.785V16.0171H6.94087V18.173Z'
                              fill='#2C2C2C'
                            />
                            <path
                              d='M12.4451 15.2936H9.56576C9.36621 15.2936 9.20404 15.4558 9.20404 15.6554V18.5347C9.20404 18.7342 9.36621 18.8964 9.56576 18.8964H12.4451C12.6446 18.8964 12.8068 18.7342 12.8068 18.5347V15.6554C12.8068 15.4558 12.6446 15.2936 12.4451 15.2936ZM12.0834 18.173H9.92749V16.0171H12.0834V18.173Z'
                              fill='#2C2C2C'
                            />
                            <path
                              d='M17.7913 15.7712L15.826 17.6871L14.9295 16.8334C14.7848 16.6954 14.5557 16.7014 14.4183 16.8461C14.2808 16.9908 14.2862 17.2199 14.4309 17.3573L15.5794 18.4515C15.6493 18.5178 15.7392 18.5516 15.829 18.5516C15.9188 18.5516 16.0111 18.5172 16.0816 18.4491L18.2965 16.2896C18.4394 16.1504 18.4424 15.9213 18.3032 15.7784C18.1639 15.6355 17.9348 15.6325 17.7919 15.7718L17.7913 15.7712Z'
                              fill='#2C2C2C'
                            />
                          </svg>
                        </HeroFieldStartAdornment>
                      ),
                    },
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': heroSearchOutlinedRootSx,
                    '& .MuiOutlinedInput-root.Mui-disabled': {
                      cursor: !hasSelectedCountry ? 'pointer' : undefined,
                    },
                    '& .MuiInputBase-input.Mui-disabled': {
                      cursor: !hasSelectedCountry ? 'pointer' : undefined,
                    },
                    '& .MuiFormHelperText-root': {
                      marginLeft: 0,
                    },
                  }}
                />
              )}
            />
          </Box>
        </Tooltip>

        <Button
          type='button'
          variant='contained'
          fullWidth
          disableElevation
          onClick={navigateWithSearchQuery}
          disabled={!canSearch}
          sx={{
            mt: 1,
            borderRadius: '10px',
            textTransform: 'none',
            fontWeight: 600,
            fontSize: '16px',
            py: '15px',
            backgroundColor: 'var(--primary)',
            fontFamily: 'var(--font-lota), sans-serif',
            color: '#fff',
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: 'rgba(0, 176, 147, 0.9)',
            },
            '&.Mui-disabled': {
              backgroundColor: '#9AD9CE',
              color: '#fff',
            },
          }}
        >
          {searchLabel}
        </Button>
      </div>
    </div>
  )
}
