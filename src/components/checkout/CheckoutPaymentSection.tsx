'use client'

import StripeCardPayment from '@/components/payments/StripeCardPayment'
import { STRIPE_CHECKOUT_CARD_BRANDS } from '@/config/stripeCheckoutPaymentDisplay'
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material'

type CheckoutPaymentSectionProps = Readonly<{
  isLoading: boolean
  clientSecret: string | null
  returnUrl: string
  submitLabel: string
  onSuccess: () => void
  onError: (message: string) => void
}>

export default function CheckoutPaymentSection({
  isLoading,
  clientSecret,
  returnUrl,
  submitLabel,
  onSuccess,
  onError,
}: CheckoutPaymentSectionProps) {
  return (
    <Card
      sx={{
        borderRadius: 3,
        border: '1px solid rgba(15, 23, 42, 0.08)',
        boxShadow: 'none',
        bgcolor: '#FFFFFF',
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
        <Stack spacing={2.5}>
          <Typography
            variant='h5'
            fontWeight={800}
            sx={{ fontSize: { xs: 20, md: 26 } }}
          >
            Payment
          </Typography>

          <Typography variant='body2' color='text.secondary'>
            Enter your card details below. MojoSim never stores your card number
            — Stripe processes payment securely.
          </Typography>

          <Typography variant='caption' color='text.secondary'>
            Accepted: {STRIPE_CHECKOUT_CARD_BRANDS.join(', ')}
          </Typography>

          {isLoading ? (
            <Box
              sx={{
                minHeight: 160,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CircularProgress color='primary' />
            </Box>
          ) : null}

          {!isLoading && clientSecret ? (
            <StripeCardPayment
              clientSecret={clientSecret}
              returnUrl={returnUrl}
              submitLabel={submitLabel}
              onSuccess={onSuccess}
              onError={onError}
            />
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  )
}
