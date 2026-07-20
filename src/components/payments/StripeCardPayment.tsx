'use client'

import { getStripe } from '@/app/lib/stripe/client'
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material'
import { FormEvent, useState } from 'react'

type StripeCardPaymentFormProps = {
  returnUrl: string
  submitLabel?: string
  disabled?: boolean
  onSuccess: () => void
  onError?: (message: string) => void
}

function StripeCardPaymentForm({
  returnUrl,
  submitLabel = 'Pay securely',
  disabled = false,
  onSuccess,
  onError,
}: StripeCardPaymentFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!stripe || !elements || disabled) {
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    const result = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl },
      redirect: 'if_required',
    })

    if (result.error) {
      const message =
        result.error.message ??
        'Payment could not be completed. Please try again.'
      setErrorMessage(message)
      onError?.(message)
      setIsSubmitting(false)
      return
    }

    if (
      result.paymentIntent?.status === 'succeeded' ||
      result.paymentIntent?.status === 'processing'
    ) {
      onSuccess()
    }

    setIsSubmitting(false)
  }

  return (
    <Box component='form' onSubmit={handleSubmit}>
      <Stack spacing={2}>
        <PaymentElement
          options={{
            wallets: {
              applePay: 'never',
              googlePay: 'never',
            },
            paymentMethodOrder: ['card'],
          }}
          onLoadError={event => {
            const message =
              (event as { error?: { message?: string } }).error?.message ??
              'Payment form failed to load. Please refresh and try again.'
            setErrorMessage(message)
            onError?.(message)
          }}
        />

        {errorMessage ? <Alert severity='error'>{errorMessage}</Alert> : null}

        <Button
          type='submit'
          fullWidth
          variant='contained'
          size='large'
          disabled={!stripe || !elements || isSubmitting || disabled}
          startIcon={
            isSubmitting ? (
              <CircularProgress color='inherit' size={18} />
            ) : (
              <LockOutlinedIcon />
            )
          }
          sx={{
            py: 1.8,
            borderRadius: '12px',
            fontWeight: 800,
            textTransform: 'none',
            fontSize: 17,
            bgcolor: '#00B093',
            boxShadow: '0 4px 14px rgba(0, 176, 147, 0.25)',
            '&:hover': {
              bgcolor: '#009681',
              boxShadow: '0 6px 20px rgba(0, 176, 147, 0.35)',
            },
            '&.Mui-disabled': {
              bgcolor: 'rgba(0, 176, 147, 0.5)',
              color: '#ffffff',
            },
          }}
        >
          {isSubmitting ? 'Processing payment...' : submitLabel}
        </Button>

        <Typography variant='caption' color='text.secondary' textAlign='center'>
          Card details are processed securely by Stripe. mojoSim never stores
          your card number.
        </Typography>
      </Stack>
    </Box>
  )
}

type StripeCardPaymentProps = StripeCardPaymentFormProps & {
  clientSecret: string
}

const getPublishableKeyConfigError = (): string | null => {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() ?? ''
  if (!key) {
    return 'Stripe is not configured. Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.'
  }
  if (key === 'pk_test_replace') {
    return 'Stripe is not configured. Replace NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY with your real Stripe publishable key.'
  }
  if (!key.startsWith('pk_test_') && !key.startsWith('pk_live_')) {
    return 'Stripe publishable key format is invalid. It must start with pk_test_ or pk_live_.'
  }
  return null
}

export default function StripeCardPayment({
  clientSecret,
  ...formProps
}: StripeCardPaymentProps) {
  const configError = getPublishableKeyConfigError()
  if (!clientSecret) {
    return (
      <Alert severity='warning'>
        Payment is not ready yet. Please try again in a moment.
      </Alert>
    )
  }
  if (configError !== null) {
    return <Alert severity='error'>{configError}</Alert>
  }

  return (
    <Elements
      stripe={getStripe()}
      options={{
        clientSecret,
        appearance: { theme: 'stripe' },
      }}
    >
      <StripeCardPaymentForm {...formProps} />
    </Elements>
  )
}
