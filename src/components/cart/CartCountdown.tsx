'use client'

import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded'
import { Box, Typography } from '@mui/material'
import { useEffect, useMemo, useState } from 'react'

type CartCountdownProps = Readonly<{
  expiresAt: string | null
  onExpireChange?: (isExpired: boolean) => void
  /** Cart checkout vs resuming a pending order payment. */
  context?: 'cart' | 'order'
}>

function getRemainingSeconds(expiresAt: string | null): number | null {
  if (!expiresAt) return null

  const difference = Math.max(
    0,
    Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)
  )

  return difference
}

function formatRemainingTime(remainingSeconds: number | null): string {
  if (remainingSeconds === null) {
    return '--'
  }

  const days = Math.floor(remainingSeconds / 86400)
  const hours = Math.floor((remainingSeconds % 86400) / 3600)
  const minutes = Math.floor((remainingSeconds % 3600) / 60)
  const seconds = remainingSeconds % 60

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`
  }

  if (minutes > 0) {
    return `${minutes}m ${seconds}s`
  }

  return `${seconds}s`
}

const CONTEXT_MESSAGES = {
  cart: {
    active: 'Complete your order within',
    expired: 'Your cart has expired. Please add your plan again.',
  },
  order: {
    active: 'Complete your payment within',
    expired:
      "This order's payment window has expired. Start a new purchase or top-up from your dashboard.",
  },
} as const

export default function CartCountdown({
  expiresAt,
  onExpireChange,
  context = 'cart',
}: CartCountdownProps) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null)

  useEffect(() => {
    const updateRemainingTime = () => {
      const nextRemainingSeconds = getRemainingSeconds(expiresAt)
      setRemainingSeconds(nextRemainingSeconds)
      onExpireChange?.(nextRemainingSeconds === 0 && expiresAt !== null)
    }

    updateRemainingTime()

    const intervalId = window.setInterval(updateRemainingTime, 1000)

    return () => window.clearInterval(intervalId)
  }, [expiresAt, onExpireChange])

  const countdownLabel = useMemo(
    () => formatRemainingTime(remainingSeconds),
    [remainingSeconds]
  )

  const isExpired = remainingSeconds === 0 && expiresAt !== null
  const isUrgent = remainingSeconds !== null && remainingSeconds < 300 // Less than 5 mins

  const accent = isExpired ? '#EF4444' : isUrgent ? '#F59E0B' : '#64748B'
  const accentBg = isExpired ? '#FEF2F2' : isUrgent ? '#FFFBEB' : '#F8FAFC'
  const accentBorder = isExpired ? '#FEE2E2' : isUrgent ? '#FEF3C7' : '#E2E8F0'

  const message = CONTEXT_MESSAGES[context]

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2.5,
        py: 1.5,
        borderRadius: 3,
        backgroundColor: accentBg,
        border: `1px solid ${accentBorder}`,
        transition: 'all 0.3s ease',
      }}
    >
      <AccessTimeRoundedIcon
        sx={{
          color: accent,
          fontSize: 20,
          animation: isUrgent && !isExpired ? 'pulse 2s infinite' : 'none',
          '@keyframes pulse': {
            '0%': { opacity: 1 },
            '50%': { opacity: 0.5 },
            '100%': { opacity: 1 },
          },
        }}
      />
      <Typography
        variant='body2'
        fontWeight={600}
        sx={{ color: '#334155', fontSize: '0.9rem' }}
      >
        {isExpired ? (
          message.expired
        ) : (
          <>
            {message.active}{' '}
            <Box
              component='span'
              sx={{
                color: isUrgent ? '#D97706' : '#101828',
                fontWeight: 800,
                fontVariantNumeric: 'tabular-nums',
                bgcolor: isUrgent
                  ? 'rgba(217, 119, 6, 0.1)'
                  : 'rgba(0,0,0,0.05)',
                px: 1,
                py: 0.25,
                borderRadius: 1,
                mx: 0.5,
                display: 'inline-block',
                minWidth: '4.5rem',
                textAlign: 'center',
              }}
            >
              {countdownLabel}
            </Box>{' '}
            to secure your reservation.
          </>
        )}
      </Typography>
    </Box>
  )
}
