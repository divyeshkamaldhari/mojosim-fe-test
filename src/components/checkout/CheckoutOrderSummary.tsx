'use client'

import type { CartPlanType, CartSummary } from '@/types/cart'
import { formatCartCurrency, formatPlanType } from '@/lib/mock/cart.mock'
import { formatPlanDataDisplay } from '@/utils/dashboard'
import { Link } from '@/i18n/routing'
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  TextField,
  Typography,
  Link as MuiLink,
} from '@mui/material'
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded'
import PublicIcon from '@mui/icons-material/Public'
import { useState } from 'react'

type CheckoutOrderSummaryProps = Readonly<{
  cart: {
    items: Array<{
      plan_name: string
      plan_type: CartPlanType
      data_mb: number
      data_label?: string | null
      validity_days: number
      quantity: number
      unit_price: string
      currency: string
    }>
  }
  summary: CartSummary
  checkoutEmail?: string | null
  appliedPromoCode?: string | null
  promoError?: string | null
  isValidatingPromo?: boolean
  onApplyPromo?: (code: string) => void | Promise<void>
  onRemovePromo?: () => void
}>

export default function CheckoutOrderSummary({
  cart,
  summary,
  checkoutEmail = null,
  appliedPromoCode = null,
  promoError = null,
  isValidatingPromo = false,
  onApplyPromo,
  onRemovePromo,
}: CheckoutOrderSummaryProps) {
  const cartItem = cart.items[0] ?? null
  const [promoInput, setPromoInput] = useState('')
  const canApplyPromo = typeof onApplyPromo === 'function'

  const handleApplyPromo = async () => {
    if (!canApplyPromo || promoInput.trim().length === 0) {
      return
    }
    await onApplyPromo(promoInput.trim())
  }

  return (
    <Stack spacing={3}>
      <Card
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '1px solid #E2E8F0',
          bgcolor: '#FFFFFF',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            p: { xs: 2.5, sm: 3 },
            bgcolor: '#F8FAFC',
            borderBottom: '1px solid #E2E8F0',
          }}
        >
          <Typography variant='subtitle1' fontWeight={800} color='#101828'>
            Order Summary
          </Typography>
        </Box>

        <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Stack spacing={2.5}>
            {cartItem ? (
              <Stack direction='row' spacing={2} alignItems='flex-start'>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: 'rgba(0, 176, 147, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <PublicIcon sx={{ color: '#00B093' }} />
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    variant='body2'
                    fontWeight={700}
                    color='#101828'
                    sx={{
                      lineHeight: 1.4,
                      mb: 0.5,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {cartItem.plan_name}
                  </Typography>
                  <Typography
                    variant='caption'
                    color='#64748B'
                    sx={{ mt: 0.5, display: 'block' }}
                  >
                    {formatPlanType(cartItem.plan_type)} ·{' '}
                    {formatPlanDataDisplay(cartItem)}
                  </Typography>
                  <Typography variant='caption' color='#64748B'>
                    {cartItem.validity_days} Days Validity
                  </Typography>
                  {cartItem.quantity > 1 ? (
                    <Typography variant='caption' color='#64748B'>
                      {cartItem.quantity} eSIMs ×{' '}
                      {formatCartCurrency(
                        cartItem.unit_price,
                        cartItem.currency
                      )}
                    </Typography>
                  ) : null}
                </Box>
                <Typography
                  variant='body2'
                  fontWeight={700}
                  color='#101828'
                  sx={{ flexShrink: 0 }}
                >
                  {formatCartCurrency(summary.subtotal, summary.currency)}
                </Typography>
              </Stack>
            ) : (
              <Typography variant='body2' color='text.secondary'>
                No items in your cart.
              </Typography>
            )}

            {canApplyPromo ? (
              <Stack spacing={1}>
                <Typography variant='body2' fontWeight={600} color='#344054'>
                  Promo code
                </Typography>
                <Stack direction='row' spacing={1}>
                  <TextField
                    size='small'
                    fullWidth
                    placeholder='Enter code'
                    value={promoInput}
                    onChange={event => setPromoInput(event.target.value)}
                    disabled={isValidatingPromo || appliedPromoCode !== null}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                      },
                    }}
                  />
                  {appliedPromoCode ? (
                    <Button
                      variant='outlined'
                      onClick={onRemovePromo}
                      disabled={isValidatingPromo}
                      sx={{ flexShrink: 0, textTransform: 'none' }}
                    >
                      Remove
                    </Button>
                  ) : (
                    <Button
                      variant='contained'
                      onClick={() => void handleApplyPromo()}
                      disabled={
                        isValidatingPromo ||
                        promoInput.trim().length === 0 ||
                        !checkoutEmail
                      }
                      sx={{
                        flexShrink: 0,
                        textTransform: 'none',
                        bgcolor: '#00B093',
                        '&:hover': { bgcolor: '#009e80' },
                      }}
                    >
                      Apply
                    </Button>
                  )}
                </Stack>
                {!checkoutEmail ? (
                  <Typography variant='caption' color='#64748B'>
                    Enter a valid email in checkout details to apply a promo
                    code.
                  </Typography>
                ) : null}
                {appliedPromoCode ? (
                  <Typography
                    variant='caption'
                    color='#00B093'
                    fontWeight={600}
                  >
                    Code {appliedPromoCode} applied
                  </Typography>
                ) : null}
                {promoError ? (
                  <Typography variant='caption' color='error.main' role='alert'>
                    {promoError}
                  </Typography>
                ) : null}
              </Stack>
            ) : null}

            <Divider sx={{ borderStyle: 'dashed' }} />

            <Stack spacing={1.5}>
              <Stack direction='row' justifyContent='space-between'>
                <Typography variant='body2' color='#64748B'>
                  Subtotal
                </Typography>
                <Typography variant='body2' fontWeight={600} color='#101828'>
                  {formatCartCurrency(summary.subtotal, summary.currency)}
                </Typography>
              </Stack>

              {summary.discount && Number.parseFloat(summary.discount) > 0 ? (
                <Stack direction='row' justifyContent='space-between'>
                  <Typography variant='body2' color='#64748B'>
                    Discount
                    {summary.discount_percent
                      ? ` (${summary.discount_percent}% off)`
                      : ''}
                  </Typography>
                  <Typography variant='body2' fontWeight={600} color='#00B093'>
                    -{formatCartCurrency(summary.discount, summary.currency)}
                  </Typography>
                </Stack>
              ) : null}

              <Stack direction='row' justifyContent='space-between'>
                <Typography variant='body2' color='#64748B'>
                  Tax
                </Typography>
                <Typography variant='body2' fontWeight={600} color='#101828'>
                  {formatCartCurrency(summary.tax, summary.currency)}
                </Typography>
              </Stack>

              <Divider sx={{ my: 1 }} />

              <Stack
                direction='row'
                justifyContent='space-between'
                alignItems='center'
              >
                <Typography variant='h6' fontWeight={800} color='#101828'>
                  Total
                </Typography>
                <Typography variant='h6' fontWeight={800} color='#00B093'>
                  {summary.currency}{' '}
                  {formatCartCurrency(summary.total, summary.currency)}
                </Typography>
              </Stack>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card
        elevation={0}
        sx={{
          borderRadius: 4,
          border: '1px solid #E2E8F0',
          bgcolor: '#FFFFFF',
          p: 2.5,
        }}
      >
        <Stack spacing={2}>
          <Stack direction='row' spacing={1.5} alignItems='center'>
            <ShieldRoundedIcon sx={{ color: '#00B093', fontSize: 20 }} />
            <Typography variant='caption' fontWeight={600} color='#344054'>
              Secure & Encrypted Checkout
            </Typography>
          </Stack>

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1.5,
              alignItems: 'center',
              opacity: 0.7,
              filter: 'grayscale(100%)',
            }}
          >
            <Typography
              variant='caption'
              fontWeight={700}
              sx={{
                border: '1px solid #E2E8F0',
                px: 1,
                py: 0.5,
                borderRadius: 1,
              }}
            >
              VISA
            </Typography>
            <Typography
              variant='caption'
              fontWeight={700}
              sx={{
                border: '1px solid #E2E8F0',
                px: 1,
                py: 0.5,
                borderRadius: 1,
              }}
            >
              MC
            </Typography>
            <Typography
              variant='caption'
              fontWeight={700}
              sx={{
                border: '1px solid #E2E8F0',
                px: 1,
                py: 0.5,
                borderRadius: 1,
              }}
            >
              STRIPE
            </Typography>
          </Box>

          <Typography
            variant='caption'
            color='#64748B'
            sx={{ lineHeight: 1.5 }}
          >
            Your payment is processed securely. We do not store your full card
            details.
          </Typography>
        </Stack>
      </Card>

      <MuiLink
        component={Link}
        href='/cart'
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          color: '#64748B',
          textDecoration: 'none',
          fontSize: '0.875rem',
          fontWeight: 600,
          transition: 'color 0.2s',
          '&:hover': { color: '#00B093' },
        }}
      >
        ← Back to cart
      </MuiLink>
    </Stack>
  )
}
