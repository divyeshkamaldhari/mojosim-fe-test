'use client'

import type { CartPlanType, CartSummary } from '@/types/cart'
import { formatCartCurrency, formatPlanType } from '@/lib/mock/cart.mock'
import { formatPlanDataDisplay } from '@/utils/dashboard'
import { Link } from '@/i18n/routing'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import {
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from '@mui/material'

type OrderSummaryCardProps = Readonly<{
  cart: {
    items: Array<{
      plan_name: string
      plan_type: CartPlanType
      data_mb: number
      data_label?: string | null
      validity_days: number
    }>
  }
  summary: CartSummary
  actionLabel?: string
  actionHref?: string
  actionDisabled?: boolean
  sticky?: boolean
  showEditCartLink?: boolean
}>

const INCLUDED_POINTS = [
  'Instant QR Code Delivery',
  'No Roaming Charges',
  '24/7 Customer Support',
  '30-Day Money Back Guarantee',
]

export default function OrderSummaryCard({
  cart,
  summary,
  actionLabel,
  actionHref,
  actionDisabled = false,
  sticky = false,
  showEditCartLink = false,
}: OrderSummaryCardProps) {
  const cartItem = cart.items[0] ?? null

  return (
    <Card
      sx={{
        position: sticky ? { xs: 'relative', lg: 'sticky' } : 'relative',
        top: sticky ? { lg: '120px' } : 'auto',
        borderRadius: 4,
        border: '1px solid #E2E8F0',
        boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.03)',
        overflow: 'hidden',
        bgcolor: '#FFFFFF',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 3,
          py: 2.5,
          bgcolor: '#F8FAFC',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant='subtitle1' fontWeight={800} color='#101828'>
          Order Summary
        </Typography>
        {showEditCartLink ? (
          <Typography
            component={Link}
            href='/cart'
            variant='body2'
            sx={{
              fontWeight: 700,
              fontSize: 13,
              color: '#00B093',
              textDecoration: 'none',
              '&:hover': { color: '#008a74' },
            }}
          >
            Edit Cart
          </Typography>
        ) : null}
      </Box>

      <CardContent sx={{ p: 3 }}>
        <Stack spacing={3}>
          {/* Line item */}
          {cartItem ? (
            <Stack spacing={0.5}>
              <Typography variant='subtitle2' fontWeight={700} color='#101828'>
                {cartItem.plan_name}
              </Typography>
              <Typography variant='body2' color='#64748B'>
                {formatPlanType(cartItem.plan_type)} ·{' '}
                {formatPlanDataDisplay(cartItem)} · {cartItem.validity_days}{' '}
                Days
              </Typography>
            </Stack>
          ) : (
            <Typography variant='body2' color='#64748B'>
              No items in your cart right now.
            </Typography>
          )}

          {/* Subtotal / Tax */}
          <Stack spacing={1.5}>
            <Stack direction='row' justifyContent='space-between'>
              <Typography variant='body2' color='#64748B'>
                Subtotal
              </Typography>
              <Typography variant='body2' fontWeight={600} color='#101828'>
                {formatCartCurrency(summary.subtotal, summary.currency)}
              </Typography>
            </Stack>
            <Stack direction='row' justifyContent='space-between'>
              <Typography variant='body2' color='#64748B'>
                Tax
              </Typography>
              <Typography variant='body2' fontWeight={600} color='#101828'>
                {formatCartCurrency(summary.tax, summary.currency)}
              </Typography>
            </Stack>
          </Stack>

          {/* Total — emphasized branded panel */}
          <Box
            sx={{
              px: 2.5,
              py: 2,
              borderRadius: 3,
              backgroundColor: 'rgba(0, 176, 147, 0.05)',
              border: '1px solid rgba(0, 176, 147, 0.15)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Stack spacing={0.25} sx={{ minWidth: 0 }}>
              <Typography
                variant='caption'
                sx={{
                  fontSize: 11,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: '#008a74',
                  fontWeight: 800,
                  lineHeight: 1.2,
                }}
              >
                Total Due
              </Typography>
              <Typography
                variant='caption'
                color='#64748B'
                sx={{ fontSize: 11, fontWeight: 500, lineHeight: 1.2 }}
              >
                Tax Included
              </Typography>
            </Stack>
            <Stack
              direction='row'
              spacing={0.75}
              alignItems='baseline'
              sx={{ flexShrink: 0 }}
            >
              <Typography
                variant='h5'
                fontWeight={900}
                sx={{ color: '#101828', lineHeight: 1 }}
              >
                {formatCartCurrency(summary.total, summary.currency)}
              </Typography>
              <Typography
                variant='caption'
                sx={{
                  fontSize: 13,
                  color: '#64748B',
                  fontWeight: 700,
                  lineHeight: 1,
                }}
              >
                {summary.currency}
              </Typography>
            </Stack>
          </Box>

          {/* Action */}
          {actionLabel && actionHref ? (
            <Stack spacing={2}>
              <Button
                component={Link}
                href={actionHref}
                fullWidth
                size='large'
                disabled={actionDisabled}
                variant='contained'
                endIcon={<ArrowForwardRoundedIcon />}
                sx={{
                  borderRadius: 3,
                  py: 1.8,
                  fontSize: 16,
                  fontWeight: 800,
                  textTransform: 'none',
                  bgcolor: '#00B093',
                  boxShadow: '0 4px 14px rgba(0, 176, 147, 0.25)',
                  '&:hover': {
                    bgcolor: '#009681',
                    boxShadow: '0 6px 20px rgba(0, 176, 147, 0.35)',
                  },
                }}
              >
                {actionLabel}
              </Button>
              <Stack
                direction='row'
                spacing={1}
                alignItems='center'
                justifyContent='center'
              >
                <LockOutlinedIcon sx={{ color: '#94A3B8', fontSize: 16 }} />
                <Typography
                  variant='caption'
                  color='#64748B'
                  sx={{ fontSize: 12, fontWeight: 600 }}
                >
                  Secure Checkout Powered By Stripe
                </Typography>
              </Stack>
            </Stack>
          ) : null}

          {/* Included list */}
          <Box
            sx={{
              p: 2,
              borderRadius: 3,
              backgroundColor: '#F8FAFC',
              border: '1px solid #F1F5F9',
            }}
          >
            <Typography
              variant='caption'
              fontWeight={800}
              sx={{
                color: '#475467',
                fontSize: 11,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                display: 'block',
                mb: 1.5,
              }}
            >
              What&apos;s Included
            </Typography>
            <Stack spacing={1.25}>
              {INCLUDED_POINTS.map(point => (
                <Stack
                  key={point}
                  direction='row'
                  spacing={1.25}
                  alignItems='center'
                >
                  <CheckCircleRoundedIcon
                    sx={{ color: '#00B093', fontSize: 18, flexShrink: 0 }}
                  />
                  <Typography
                    variant='body2'
                    sx={{ fontSize: 13, color: '#344054', fontWeight: 500 }}
                  >
                    {point}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}
