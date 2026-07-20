'use client'

import CloseIcon from '@mui/icons-material/Close'
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Tab,
  TextField,
  Tabs,
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'

import { API_CONFIG } from '@/config/api.config'

type CompatibleDevice = Readonly<{
  id?: number | string
  name?: string
  brand?: string
  model?: string
  os?: string
  platform?: string
  device_type?: string
}>

type CompatibleDevicesResponse = Readonly<{
  data?: CompatibleDevice[] | { devices?: CompatibleDevice[] }
  devices?: CompatibleDevice[]
}>

type DestinationCompatibilityModalProps = Readonly<{
  open: boolean
  onClose: () => void
}>

type CompatibilityTab = 'ios' | 'android'

function parseDevices(
  payload: CompatibleDevicesResponse | null
): CompatibleDevice[] {
  if (!payload) return []
  if (Array.isArray(payload.devices)) return payload.devices
  if (Array.isArray(payload.data)) return payload.data
  if (payload.data && Array.isArray(payload.data.devices))
    return payload.data.devices
  return []
}

function deviceLabel(device: CompatibleDevice): string {
  if (typeof device.name === 'string' && device.name.trim().length > 0)
    return device.name
  const parts = [device.brand, device.model].filter(
    (p): p is string => typeof p === 'string' && p.trim().length > 0
  )
  return parts.join(' ').trim() || 'Unnamed device'
}

function inferCompatibilityTab(device: CompatibleDevice): CompatibilityTab {
  const name = deviceLabel(device).toLowerCase()
  const hint = [device.os, device.platform, device.device_type]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .join(' ')
    .toLowerCase()

  const combined = `${name} ${hint}`
  if (
    combined.includes('ios') ||
    combined.includes('iphone') ||
    combined.includes('ipad') ||
    combined.includes('ipod') ||
    combined.includes('apple')
  ) {
    return 'ios'
  }
  return 'android'
}

const COMPATIBILITY_DESCRIPTION = [
  'To use an mojo Esim, a device must meet the following conditions:',
  'The device supports eSIMs.',
  'The device is not carrier or network-locked.',
  'The device is not jailbroken (iOS) or rooted (Android).',
  'You can use our list to see if the device you want to use is eSIM- compatible. Note, some regional models may not support eSIMs.',
  "Don't see your device? Our list is updated regularly, but not exhaustive — check with the device manufacturer to confirm it supports eSIMs.",
] as const

export default function DestinationCompatibilityModal({
  open,
  onClose,
}: DestinationCompatibilityModalProps) {
  const [payload, setPayload] = useState<CompatibleDevicesResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<CompatibilityTab>('ios')
  const [searchValue, setSearchValue] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    if (!open) return
    const next = searchValue.trim()
    const t = setTimeout(() => setDebouncedSearch(next), 300)
    return () => clearTimeout(t)
  }, [open, searchValue])

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    const isInitial = payload === null && debouncedSearch.length === 0
    if (isInitial) setIsLoading(true)
    setIsSearching(!isInitial)
    setError(null)
    ;(async () => {
      try {
        const params = new URLSearchParams({
          page: '1',
          limit: '1000',
        })
        if (debouncedSearch.length > 0) {
          params.set('search', debouncedSearch)
        }
        const res = await fetch(
          `${API_CONFIG.BASE_URL}/compatible-devices?${params.toString()}`,
          {
            signal: controller.signal,
          }
        )
        if (!res.ok) {
          setError('Unable to load compatible devices right now.')
          if (payload === null) setPayload(null)
          return
        }
        const json = (await res.json()) as CompatibleDevicesResponse
        setPayload(json)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError('Unable to load compatible devices right now.')
        if (payload === null) setPayload(null)
      } finally {
        setIsLoading(false)
        setIsSearching(false)
      }
    })()

    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, debouncedSearch])

  const devices = useMemo(() => parseDevices(payload), [payload])
  const iosDevices = useMemo(
    () => devices.filter(device => inferCompatibilityTab(device) === 'ios'),
    [devices]
  )
  const androidDevices = useMemo(
    () => devices.filter(device => inferCompatibilityTab(device) === 'android'),
    [devices]
  )

  useEffect(() => {
    if (open) return
    setSearchValue('')
    setDebouncedSearch('')
    setPayload(null)
    setError(null)
    setIsLoading(false)
    setIsSearching(false)
    setActiveTab('ios')
  }, [open])

  useEffect(() => {
    if (!open || !debouncedSearch) return

    if (iosDevices.length > 0 && androidDevices.length === 0) {
      setActiveTab(prev => (prev === 'ios' ? prev : 'ios'))
      return
    }
    if (androidDevices.length > 0 && iosDevices.length === 0) {
      setActiveTab(prev => (prev === 'android' ? prev : 'android'))
      return
    }
    if (iosDevices.length > 0 && androidDevices.length > 0) {
      setActiveTab(prev => (prev === 'ios' ? prev : 'ios'))
    }
  }, [open, debouncedSearch, iosDevices.length, androidDevices.length])
  const tabDevices = activeTab === 'ios' ? iosDevices : androidDevices

  let content: React.ReactNode
  if (isLoading) {
    content = (
      <p className='text-[12px] sm:text-[14px] text-[#5B5D63]'>
        Loading compatible devices...
      </p>
    )
  } else if (error) {
    content = (
      <p className='text-[12px] sm:text-[14px] text-[#B42318]'>{error}</p>
    )
  } else if (tabDevices.length > 0) {
    content = (
      <ul className='space-y-2 text-[12px] sm:text-[14px] text-[#2C2D30]'>
        {tabDevices.map((device, idx) => (
          <li
            key={`${device.id ?? 'device'}-${idx}`}
            className='rounded-[8px] border border-[#E5E7EB] px-3 py-2'
          >
            {deviceLabel(device)}
          </li>
        ))}
      </ul>
    )
  } else {
    content = (
      <p className='text-[12px] sm:text-[14px] text-[#5B5D63]'>
        No compatible device data is available at the moment.
      </p>
    )
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='sm'>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pr: 1.5,
          fontSize: { xs: '1rem', sm: '1.25rem' },
          py: { xs: 1.5, sm: 2 },
        }}
      >
        Check compatibility
        <IconButton
          size='small'
          onClick={onClose}
          aria-label='Close compatibility'
        >
          <CloseIcon fontSize='small' />
        </IconButton>
      </DialogTitle>
      <DialogContent
        dividers
        sx={{
          px: { xs: 2, sm: 3 },
          py: { xs: 2, sm: 3 },
        }}
      >
        <div className='space-y-2 text-[12px] sm:text-[14px] leading-snug sm:leading-normal text-[#2C2D30]'>
          <p>{COMPATIBILITY_DESCRIPTION[0]}</p>
          <ul className='list-disc pl-5 space-y-1'>
            <li>{COMPATIBILITY_DESCRIPTION[1]}</li>
            <li>{COMPATIBILITY_DESCRIPTION[2]}</li>
            <li>{COMPATIBILITY_DESCRIPTION[3]}</li>
          </ul>
          <p>{COMPATIBILITY_DESCRIPTION[4]}</p>
          <p>
            <strong>Don&apos;t see your device?</strong> Our list is updated
            regularly, but not exhaustive - check with the device manufacturer
            to confirm it supports eSIMs.
          </p>
        </div>

        <Box sx={{ mt: 2 }}>
          <TextField
            fullWidth
            size='small'
            label='Search your device'
            value={searchValue}
            onChange={e => setSearchValue(e.target.value)}
            placeholder='e.g. iPhone 14, Galaxy S23'
            sx={{
              '& .MuiInputLabel-root': {
                fontSize: { xs: '0.8125rem', sm: '1rem' },
              },
              '& .MuiInputBase-input': {
                fontSize: { xs: '0.8125rem', sm: '1rem' },
              },
            }}
          />
          {isSearching && (
            <p className='mt-1 text-[11px] sm:text-[12px] text-[#6B7280]'>
              Searching…
            </p>
          )}
        </Box>

        <Box sx={{ mt: 2 }}>
          <Tabs
            value={activeTab}
            onChange={(_, nextValue: CompatibilityTab) =>
              setActiveTab(nextValue)
            }
            variant='fullWidth'
            aria-label='Compatibility tabs'
            sx={{
              minHeight: { xs: 40, sm: 48 },
              '& .MuiTab-root': {
                fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                minHeight: { xs: 40, sm: 48 },
                py: { xs: 1, sm: 1.5 },
              },
            }}
          >
            <Tab value='ios' label='iOS' />
            <Tab value='android' label='Android' />
          </Tabs>
        </Box>

        <Box
          sx={{
            mt: 2,
            ...(tabDevices.length > 0
              ? {
                  maxHeight: { xs: 280, sm: 360 },
                  overflowY: 'auto',
                  pr: 0.5,
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#98A2B3 transparent',
                  '&::-webkit-scrollbar': { width: '8px' },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: '#98A2B3',
                    borderRadius: '999px',
                  },
                }
              : { overflow: 'visible' }),
          }}
        >
          {content}
        </Box>
      </DialogContent>
    </Dialog>
  )
}
