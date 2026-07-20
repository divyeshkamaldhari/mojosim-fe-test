'use client'

import React, { useMemo } from 'react'
import type { CartItem } from '@/types/cart'
import { formatCartCurrency, formatPlanType } from '@/lib/mock/cart.mock'
import { formatPlanDataDisplay } from '@/utils/dashboard'
import { Link } from '@/i18n/routing'
import {
  slugifyDestinationName,
  REGION_URL_PREFIX,
} from '@/utils/destinationSlug'
import DataUsageRoundedIcon from '@mui/icons-material/DataUsageRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import EventOutlinedIcon from '@mui/icons-material/EventOutlined'
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined'
import {
  DESTINATION_ESIMS_MAX,
  DESTINATION_ESIMS_MIN,
} from '@/utils/destinationCountry'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import ReactCountryFlag from 'react-country-flag'

type CartItemCardProps = Readonly<{
  item: CartItem
  onRemove: (itemId: number) => void
  onShowCoverage: (item: CartItem) => void
  onQuantityChange?: (quantity: number) => void
  isQuantityUpdating?: boolean
}>

const META_ICON_STYLES = { color: '#94A3B8', fontSize: 18 } as const

export default function CartItemCard({
  item,
  onRemove,
  onShowCoverage,
  onQuantityChange,
  isQuantityUpdating = false,
}: CartItemCardProps) {
  const hiddenDestinationsCount = Math.max(0, item.destinations.length - 4)
  const lineTotal = Number.parseFloat(item.unit_price) * item.quantity
  const esimLabel = item.quantity === 1 ? 'eSIM' : 'eSIMs'

  const editHref = useMemo(() => {
    if (item.plan_type === 'global') {
      return `/destinations/${REGION_URL_PREFIX}global`
    }

    const name =
      item.plan_type === 'local'
        ? item.destinations[0]?.country_name
        : item.region_name

    if (!name) return `/destinations/${REGION_URL_PREFIX}global`

    return `/destinations/${REGION_URL_PREFIX}${slugifyDestinationName(name)}`
  }, [item.plan_type, item.destinations, item.region_name])

  return (
    <Card
      sx={{
        position: 'relative',
        borderRadius: 3,
        border: '1px solid #E2E8F0',
        boxShadow: 'none',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        '&:hover': {
          borderColor: '#00B093',
          boxShadow: '0 8px 24px rgba(0, 176, 147, 0.04)',
        },
        // Subtle brand left accent
        '&::before': {
          content: '""',
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 3,
          backgroundColor: '#00B093',
        },
      }}
    >
      <CardContent sx={{ p: { xs: 2, md: 3 } }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={{ xs: 2, md: 3 }}
        >
          {/* Flag / image block */}
          {item.flag_url ? (
            <Box
              component='img'
              src={item.flag_url}
              alt={item.plan_name}
              sx={{
                width: { xs: '100%', md: 140 },
                height: { xs: 140, md: 100 },
                objectFit: 'cover',
                borderRadius: 2,
                border: '1px solid #F1F5F9',
                flexShrink: 0,
              }}
            />
          ) : (
            <Box
              aria-hidden='true'
              sx={{
                width: { xs: '100%', md: 140 },
                height: { xs: 140, md: 100 },
                borderRadius: 2,
                border: '1px solid #F1F5F9',
                backgroundColor: '#F8FAFC',
                flexShrink: 0,
              }}
            />
          )}

          {/* Body */}
          <Stack flex={1} minWidth={0} spacing={2}>
            <Stack
              direction='row'
              spacing={1.5}
              justifyContent='space-between'
              alignItems='flex-start'
            >
              <Stack spacing={0.5} minWidth={0}>
                <Typography
                  variant='subtitle1'
                  fontWeight={800}
                  sx={{
                    fontSize: 18,
                    lineHeight: 1.3,
                    color: '#101828',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {item.plan_name}
                </Typography>
                <Chip
                  label={formatPlanType(item.plan_type)}
                  size='small'
                  variant='outlined'
                  sx={{
                    width: 'fit-content',
                    height: 22,
                    fontSize: 11,
                    fontWeight: 700,
                    borderColor: '#E2E8F0',
                    color: '#64748B',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                />
              </Stack>

              <Stack
                direction='row'
                spacing={1}
                alignItems='center'
                sx={{ flexShrink: 0 }}
              >
                <Tooltip title='Change Plan'>
                  <IconButton
                    component={Link}
                    href={editHref}
                    size='small'
                    sx={{
                      color: '#94A3B8',
                      '&:hover': {
                        color: '#00B093',
                        backgroundColor: 'rgba(0, 176, 147, 0.05)',
                      },
                    }}
                  >
                    <EditOutlinedIcon fontSize='small' />
                  </IconButton>
                </Tooltip>
                <Tooltip title='Remove Plan'>
                  <IconButton
                    onClick={() => onRemove(item.id)}
                    size='small'
                    sx={{
                      color: '#94A3B8',
                      '&:hover': {
                        color: '#EF4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.05)',
                      },
                    }}
                  >
                    <DeleteOutlineRoundedIcon fontSize='small' />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>

            {/* Meta strip — data, validity, destinations */}
            <Stack
              direction='row'
              spacing={{ xs: 2, md: 3 }}
              flexWrap='wrap'
              useFlexGap
              sx={{ color: '#475467' }}
            >
              <Stack direction='row' spacing={1} alignItems='center'>
                <DataUsageRoundedIcon sx={META_ICON_STYLES} />
                <Typography variant='body2' fontWeight={500}>
                  {formatPlanDataDisplay(item)}
                </Typography>
              </Stack>
              <Stack direction='row' spacing={1} alignItems='center'>
                <EventOutlinedIcon sx={META_ICON_STYLES} />
                <Typography variant='body2' fontWeight={500}>
                  {item.validity_days} Days
                </Typography>
              </Stack>
              <Stack direction='row' spacing={1} alignItems='center'>
                <PublicOutlinedIcon sx={META_ICON_STYLES} />
                <Typography variant='body2' fontWeight={500}>
                  {item.destinations.length}{' '}
                  {item.destinations.length === 1 ? 'Country' : 'Countries'}
                </Typography>
              </Stack>
              <Stack direction='row' spacing={1} alignItems='center'>
                <Typography variant='body2' fontWeight={500}>
                  {item.quantity} {esimLabel}
                </Typography>
                {onQuantityChange ? (
                  <Stack
                    direction='row'
                    spacing={0.5}
                    alignItems='center'
                    sx={{
                      border: '1px solid #E2E8F0',
                      borderRadius: 2,
                      p: 0.25,
                    }}
                  >
                    <IconButton
                      size='small'
                      disabled={
                        isQuantityUpdating ||
                        item.quantity <= DESTINATION_ESIMS_MIN
                      }
                      onClick={() => onQuantityChange(item.quantity - 1)}
                      aria-label='Decrease eSIM quantity'
                    >
                      <RemoveIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                    <Typography
                      variant='body2'
                      fontWeight={700}
                      sx={{ minWidth: 20, textAlign: 'center' }}
                    >
                      {item.quantity}
                    </Typography>
                    <IconButton
                      size='small'
                      disabled={
                        isQuantityUpdating ||
                        item.quantity >= DESTINATION_ESIMS_MAX
                      }
                      onClick={() => onQuantityChange(item.quantity + 1)}
                      aria-label='Increase eSIM quantity'
                    >
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Stack>
                ) : null}
              </Stack>
            </Stack>

            {/* Coverage chips + price footer */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              justifyContent='space-between'
              alignItems={{ xs: 'stretch', sm: 'flex-end' }}
              sx={{
                pt: 2,
                borderTop: '1px solid #F1F5F9',
              }}
            >
              <Stack
                direction='row'
                spacing={1}
                alignItems='center'
                flexWrap='wrap'
                useFlexGap
                sx={{ minWidth: 0 }}
              >
                {item.destinations.slice(0, 4).map(destination => (
                  <Tooltip
                    key={destination.country_code}
                    title={destination.country_name}
                  >
                    <Box
                      sx={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: '1px solid #E2E8F0',
                        flexShrink: 0,
                      }}
                    >
                      <ReactCountryFlag
                        countryCode={destination.country_code}
                        svg
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    </Box>
                  </Tooltip>
                ))}
                {hiddenDestinationsCount > 0 ? (
                  <Box
                    sx={{
                      px: 1,
                      height: 24,
                      borderRadius: 999,
                      backgroundColor: '#F1F5F9',
                      color: '#64748B',
                      fontSize: 11,
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    +{hiddenDestinationsCount}
                  </Box>
                ) : null}
                <Button
                  onClick={() => onShowCoverage(item)}
                  size='small'
                  variant='text'
                  sx={{
                    minWidth: 0,
                    px: 1,
                    fontSize: 13,
                    fontWeight: 800,
                    color: '#00B093',
                    textTransform: 'none',
                    '&:hover': {
                      backgroundColor: 'transparent',
                      color: '#008a74',
                    },
                  }}
                >
                  Show Coverage
                </Button>
              </Stack>

              <Stack
                spacing={0}
                alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
              >
                <Typography
                  variant='caption'
                  color='#64748B'
                  sx={{
                    fontSize: 11,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    fontWeight: 700,
                  }}
                >
                  Item Total
                </Typography>
                {item.quantity > 1 ? (
                  <Typography
                    variant='caption'
                    color='#64748B'
                    sx={{ display: 'block', mb: 0.25 }}
                  >
                    {formatCartCurrency(item.unit_price, item.currency)} ×{' '}
                    {item.quantity}
                  </Typography>
                ) : null}
                <Typography
                  variant='h5'
                  fontWeight={900}
                  sx={{ color: '#101828', lineHeight: 1.1 }}
                >
                  {formatCartCurrency(String(lineTotal), item.currency)}{' '}
                  <Box
                    component='span'
                    sx={{
                      fontSize: 13,
                      color: '#64748B',
                      fontWeight: 700,
                    }}
                  >
                    {item.currency}
                  </Box>
                </Typography>
              </Stack>
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}
