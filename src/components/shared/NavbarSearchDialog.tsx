'use client'

import CloseIcon from '@mui/icons-material/Close'
import SearchIcon from '@mui/icons-material/Search'
import {
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'

import { DestinationFlagBadge } from '@/components/shared/DestinationFlag'
import { API_CONFIG } from '@/config/api.config'
import { Link } from '@/i18n/routing'
import { formatCartCurrency } from '@/lib/mock/cart.mock'
import {
  destinationMenuHref,
  mapAvailableDestinationsToOptions,
  planSearchDestinationLabel,
  planSearchResultHref,
  resolvePlanSearchFlagProps,
  type AvailableDestinationsResponse,
  type NavbarPlanSearchItem,
} from '@/utils/navbar-destination-search'

type NavbarSearchDialogProps = {
  open: boolean
  onClose: () => void
}

type SearchResults = {
  locations: ReturnType<typeof mapAvailableDestinationsToOptions>
  packages: NavbarPlanSearchItem[]
}

const emptyResults: SearchResults = { locations: [], packages: [] }

export default function NavbarSearchDialog({
  open,
  onClose,
}: NavbarSearchDialogProps) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [results, setResults] = useState<SearchResults>(emptyResults)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!open) {
      setQuery('')
      setDebouncedQuery('')
      setResults(emptyResults)
      return
    }

    const trimmed = query.trim()
    const timer = window.setTimeout(() => setDebouncedQuery(trimmed), 300)
    return () => window.clearTimeout(timer)
  }, [open, query])

  useEffect(() => {
    if (!open) return

    const trimmed = debouncedQuery.trim()
    if (trimmed.length < 2) {
      setResults(emptyResults)
      setIsLoading(false)
      return
    }

    const controller = new AbortController()
    setIsLoading(true)
    ;(async () => {
      try {
        const params = new URLSearchParams({ q: trimmed })
        const [destRes, plansRes] = await Promise.all([
          fetch(
            `${API_CONFIG.BASE_URL}/plans/destinations/available?${params.toString()}`,
            { signal: controller.signal }
          ),
          fetch(`${API_CONFIG.BASE_URL}/plans/search?${params.toString()}`, {
            signal: controller.signal,
          }),
        ])

        let locations = emptyResults.locations
        if (destRes.ok) {
          const payload =
            (await destRes.json()) as AvailableDestinationsResponse
          locations = mapAvailableDestinationsToOptions(payload)
        }

        let packages: NavbarPlanSearchItem[] = []
        if (plansRes.ok) {
          const payload = (await plansRes.json()) as {
            data?: NavbarPlanSearchItem[]
          }
          packages = Array.isArray(payload.data) ? payload.data : []
        }

        if (!controller.signal.aborted) {
          setResults({ locations, packages })
        }
      } catch {
        if (!controller.signal.aborted) {
          setResults(emptyResults)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    })()

    return () => controller.abort()
  }, [open, debouncedQuery])

  const trimmedQuery = debouncedQuery.trim()
  const hasQuery = trimmedQuery.length >= 2
  const hasResults = results.locations.length > 0 || results.packages.length > 0

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='sm'
      slotProps={{
        paper: {
          sx: {
            borderRadius: 2,
            mx: { xs: 1.5, sm: 2 },
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 1.5,
          fontSize: { xs: '1rem', sm: '1.125rem' },
        }}
      >
        Search destinations &amp; plans
        <IconButton size='small' onClick={onClose} aria-label='Close search'>
          <CloseIcon fontSize='small' />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
        <TextField
          fullWidth
          autoFocus
          size='small'
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder='Search locations or packages (e.g. Germany, Europe 5GB)'
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position='start'>
                  <SearchIcon fontSize='small' sx={{ color: '#64748B' }} />
                </InputAdornment>
              ),
            },
          }}
        />

        <Box sx={{ mt: 2, minHeight: 120 }}>
          {!hasQuery && (
            <Typography variant='body2' color='text.secondary'>
              Type at least 2 characters to search countries, regions, and eSIM
              packages.
            </Typography>
          )}

          {hasQuery && isLoading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={28} />
            </Box>
          )}

          {hasQuery && !isLoading && !hasResults && (
            <Typography variant='body2' color='text.secondary' sx={{ py: 2 }}>
              No matching locations or packages found.
            </Typography>
          )}

          {hasQuery && !isLoading && results.locations.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography
                variant='overline'
                sx={{ color: '#64748B', letterSpacing: '0.08em' }}
              >
                Locations
              </Typography>
              <List dense disablePadding>
                {results.locations.map(location => (
                  <ListItemButton
                    key={location.id}
                    component={Link}
                    href={destinationMenuHref(location)}
                    onClick={onClose}
                    sx={{ borderRadius: 1, px: 1.5, gap: 1.5 }}
                  >
                    <DestinationFlagBadge
                      countryCode={location.countryCode || location.id}
                      flagUrl={location.flagUrl}
                      label={location.name}
                    />
                    <ListItemText primary={location.name} />
                  </ListItemButton>
                ))}
              </List>
            </Box>
          )}

          {hasQuery && !isLoading && results.packages.length > 0 && (
            <Box>
              <Typography
                variant='overline'
                sx={{ color: '#64748B', letterSpacing: '0.08em' }}
              >
                Packages
              </Typography>
              <List dense disablePadding>
                {results.packages.map(plan => (
                  <ListItemButton
                    key={plan.id}
                    component={Link}
                    href={planSearchResultHref(plan, trimmedQuery)}
                    onClick={onClose}
                    sx={{
                      borderRadius: 1,
                      px: 1.5,
                      py: 1,
                      gap: 1.5,
                      alignItems: 'center',
                    }}
                  >
                    <DestinationFlagBadge
                      {...resolvePlanSearchFlagProps(plan, results.locations)}
                    />
                    <ListItemText
                      primary={planSearchDestinationLabel(plan)}
                      secondary={`${plan.name} · ${formatCartCurrency(plan.price, plan.currency)}`}
                      slotProps={{
                        primary: {
                          sx: {
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            color: '#111827',
                          },
                        },
                        secondary: { sx: { color: '#64748B', mt: 0.25 } },
                      }}
                      sx={{ my: 0 }}
                    />
                  </ListItemButton>
                ))}
              </List>
            </Box>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  )
}
