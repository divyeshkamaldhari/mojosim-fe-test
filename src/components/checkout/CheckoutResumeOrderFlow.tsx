'use client'

import CheckoutPageShell from '@/components/checkout/CheckoutPageShell'
import CheckoutPaymentSection from '@/components/checkout/CheckoutPaymentSection'
import CheckoutPendingOrderSummary from '@/components/checkout/CheckoutPendingOrderSummary'
import CheckoutResumeStepper from '@/components/checkout/CheckoutResumeStepper'
import CartCountdown from '@/components/cart/CartCountdown'
import { checkoutResumeOrderPath } from '@/app/lib/checkout-order-path'
import { formatCurrency } from '@/utils/dashboard'
import { Link, useRouter } from '@/i18n/routing'
import {
  useGetOrderByIdQuery,
  useRefreshOrderPaymentIntentMutation,
  useVerifyOrderPaymentMutation,
} from '@/store/api/orderApi'
import {
  selectIsAuthenticated,
  selectIsAuthHydrated,
} from '@/store/slices/authSlice'
import {
  canResumePendingOrderPayment,
  getPendingOrderExpiresAt,
  isPendingOrderExpired,
} from '@/utils/pendingOrder'
import {
  Alert,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material'
import { useLocale } from 'next-intl'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'

type CheckoutResumeOrderFlowProps = Readonly<{
  orderId: number
}>

export default function CheckoutResumeOrderFlow({
  orderId,
}: CheckoutResumeOrderFlowProps) {
  const router = useRouter()
  const locale = useLocale()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isAuthHydrated = useSelector(selectIsAuthHydrated)

  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [isLoadingPayment, setIsLoadingPayment] = useState(false)
  const [paymentRetryKey, setPaymentRetryKey] = useState(0)

  const {
    data: order,
    isLoading,
    isError,
  } = useGetOrderByIdQuery(orderId, {
    skip: !isAuthHydrated || !isAuthenticated,
  })
  const [refreshOrderPaymentIntent] = useRefreshOrderPaymentIntentMutation()
  const [verifyOrderPayment] = useVerifyOrderPaymentMutation()

  const canPay = order ? canResumePendingOrderPayment(order) : false
  const expired = order ? isPendingOrderExpired(order) : false
  const paymentExpiresAt = order ? getPendingOrderExpiresAt(order) : null
  const paymentIntentLoadedForOrderId = useRef<number | null>(null)

  useEffect(() => {
    if (!isAuthHydrated) {
      return
    }
    if (!isAuthenticated) {
      router.replace(
        `/login?returnUrl=${encodeURIComponent(checkoutResumeOrderPath(orderId))}`
      )
    }
  }, [isAuthHydrated, isAuthenticated, orderId, router])

  useEffect(() => {
    if (!canPay) {
      paymentIntentLoadedForOrderId.current = null
      setClientSecret(null)
      return
    }

    if (paymentIntentLoadedForOrderId.current === orderId) {
      return
    }

    let cancelled = false
    paymentIntentLoadedForOrderId.current = orderId
    setIsLoadingPayment(true)
    setCheckoutError(null)
    setClientSecret(null)

    void refreshOrderPaymentIntent(orderId)
      .unwrap()
      .then(session => {
        if (cancelled) return
        if (!session.client_secret) {
          paymentIntentLoadedForOrderId.current = null
          setCheckoutError('Could not prepare payment. Please try again.')
          return
        }
        setClientSecret(session.client_secret)
      })
      .catch(() => {
        if (!cancelled) {
          paymentIntentLoadedForOrderId.current = null
          setCheckoutError('Could not load payment for this order.')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingPayment(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [orderId, canPay, paymentRetryKey, refreshOrderPaymentIntent])

  const returnUrl = useMemo(() => {
    if (typeof globalThis.location === 'undefined') {
      return ''
    }
    return `${globalThis.location.origin}/${locale}/checkout/success?order_id=${orderId}`
  }, [locale, orderId])

  const handlePaymentSuccess = async () => {
    try {
      await verifyOrderPayment(orderId).unwrap()
      router.push(`/checkout/success?order_id=${orderId}`)
    } catch {
      setCheckoutError(
        'Payment submitted but confirmation is still processing. Check your orders in a moment.'
      )
    }
  }

  if (!isAuthHydrated || !isAuthenticated) {
    return (
      <Stack
        alignItems='center'
        justifyContent='center'
        sx={{ minHeight: '50vh' }}
      >
        <CircularProgress />
      </Stack>
    )
  }

  if (isLoading) {
    return (
      <Stack
        alignItems='center'
        justifyContent='center'
        sx={{ minHeight: '50vh' }}
      >
        <CircularProgress />
      </Stack>
    )
  }

  if (isError || !order) {
    return (
      <Stack
        alignItems='center'
        spacing={2}
        sx={{ minHeight: '50vh', pt: 6, px: 2 }}
      >
        <Typography variant='h6' fontWeight={700}>
          Order not found
        </Typography>
        <Button
          component={Link}
          href='/dashboard/orders'
          variant='contained'
          sx={{
            py: 1.25,
            px: 4,
            textTransform: 'none',
            fontWeight: 800,
            borderRadius: 3,
            bgcolor: '#00B093',
            '&:hover': {
              bgcolor: '#009681',
              boxShadow: '0 4px 14px rgba(0, 176, 147, 0.25)',
            },
          }}
        >
          Back to orders
        </Button>
      </Stack>
    )
  }

  if (order.status !== 'pending') {
    return (
      <Stack
        alignItems='center'
        spacing={2}
        sx={{ minHeight: '50vh', pt: 6, px: 2 }}
      >
        <Typography variant='h6' fontWeight={700}>
          This order is no longer awaiting payment
        </Typography>
        <Button
          component={Link}
          href={`/dashboard/orders/${order.id}`}
          variant='contained'
          sx={{
            py: 1.25,
            px: 4,
            textTransform: 'none',
            fontWeight: 800,
            borderRadius: 3,
            bgcolor: '#00B093',
            '&:hover': {
              bgcolor: '#009681',
              boxShadow: '0 4px 14px rgba(0, 176, 147, 0.25)',
            },
          }}
        >
          View order
        </Button>
      </Stack>
    )
  }

  const payLabel = `Pay ${formatCurrency(order.amount, order.currency)} ${order.currency}`

  return (
    <CheckoutPageShell
      main={
        <>
          <CheckoutResumeStepper orderId={order.id} />

          {paymentExpiresAt ? (
            <CartCountdown expiresAt={paymentExpiresAt} context='order' />
          ) : null}

          {expired ? (
            <Alert severity='warning'>
              This order&apos;s payment window has expired. Start a new purchase
              or top-up from your dashboard.
            </Alert>
          ) : null}

          {checkoutError ? (
            <Alert
              severity='error'
              action={
                canPay ? (
                  <Button
                    color='inherit'
                    size='small'
                    onClick={() => {
                      paymentIntentLoadedForOrderId.current = null
                      setPaymentRetryKey(key => key + 1)
                    }}
                  >
                    Retry
                  </Button>
                ) : undefined
              }
            >
              {checkoutError}
            </Alert>
          ) : null}

          {!expired ? (
            <CheckoutPaymentSection
              isLoading={isLoadingPayment}
              clientSecret={clientSecret}
              returnUrl={returnUrl}
              submitLabel={payLabel}
              onSuccess={() => void handlePaymentSuccess()}
              onError={message => setCheckoutError(message)}
            />
          ) : null}
        </>
      }
      aside={<CheckoutPendingOrderSummary order={order} />}
    />
  )
}
