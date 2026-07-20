'use client'

import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded'
import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material'

import { STRIPE_CHECKOUT_CARD_BRANDS } from '@/config/stripeCheckoutPaymentDisplay'

export default function PaymentForm() {
  return (
    <Card
      sx={{
        borderRadius: 4,
        border: '1px solid rgba(23, 23, 23, 0.08)',
        boxShadow: 'none',
      }}
    >
      <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
        <Stack spacing={2}>
          <Typography variant='h6' fontWeight={800}>
            Secure Payment
          </Typography>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              p: 2,
              borderRadius: 3,
              backgroundColor: 'rgba(255, 6, 60, 0.06)',
              border: '1px solid rgba(255, 6, 60, 0.14)',
            }}
          >
            <CreditCardRoundedIcon sx={{ color: '#FF063C' }} />
            <Typography variant='body2' color='text.secondary'>
              Enter your card details below to complete payment on mojoSim. We
              never collect or store raw card numbers — Stripe handles card
              processing securely.
            </Typography>
          </Box>
          <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
            <Typography variant='body2' color='text.secondary'>
              Accepted cards:
            </Typography>
            {STRIPE_CHECKOUT_CARD_BRANDS.map(card => (
              <Chip key={card} label={card} size='small' variant='outlined' />
            ))}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}
