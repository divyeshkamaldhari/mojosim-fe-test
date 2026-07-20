'use client'

import AuthGuard from '@/components/auth/AuthGuard'
import {
  getCheckoutRecoveryState,
  saveCheckoutRecoveryState,
  type CheckoutRecoveryState,
} from '@/app/lib/checkout-storage'
import { formatCartCurrency } from '@/lib/mock/cart.mock'
import { Link, useRouter } from '@/i18n/routing'
import {
  useLazyGetOrderStatusQuery,
  useVerifyOrderPaymentMutation,
} from '@/store/api/orderApi'
import { baseApi } from '@/store/api/baseApi'
import type { AppDispatch } from '@/store'
import {
  selectCurrentUser,
  selectIsAuthenticated,
  selectIsAuthHydrated,
} from '@/store/slices/authSlice'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import BoltRoundedIcon from '@mui/icons-material/BoltRounded'
import SimCardOutlinedIcon from '@mui/icons-material/SimCardOutlined'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from '@mui/material'
import { useSearchParams } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { OrderStatusDetails } from '@/types/order'

const POLL_INTERVAL_MS = 3000
const MAX_POLL_ATTEMPTS = 12

const secondaryActionButtonSx = {
  textTransform: 'none',
  fontWeight: 700,
  borderRadius: 2,
  lineHeight: 1,
  borderColor: '#E2E8F0',
  color: '#64748B',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  '&:hover': {
    borderColor: '#00B093',
    color: '#00B093',
    bgcolor: 'rgba(0, 176, 147, 0.05)',
  },
  '& .MuiButton-startIcon': {
    margin: 0,
    marginRight: '8px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
} as const

const secondaryActionButtonIconSx = {
  fontSize: 18,
  display: 'block',
} as const

function parseOrderId(value: string | null): number | null {
  if (!value) {
    return null
  }

  const orderId = Number(value)
  return Number.isInteger(orderId) && orderId > 0 ? orderId : null
}

function getPlanName(orderStatus: OrderStatusDetails | null): string {
  const snapshot = orderStatus?.order.billing_snapshot
  if (snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot)) {
    const name = (snapshot as Record<string, unknown>).name
    if (typeof name === 'string' && name.length > 0) {
      return name
    }
  }

  return 'Your eSIM plan'
}

function buildRecoveryState(
  currentState: CheckoutRecoveryState | null,
  orderStatus: OrderStatusDetails
): CheckoutRecoveryState {
  return {
    orderId: orderStatus.order.id,
    cartId: orderStatus.order.cart_id,
    idempotencyKey:
      currentState?.idempotencyKey ?? orderStatus.order.idempotency_key,
    createdAt: currentState?.createdAt ?? new Date().toISOString(),
  }
}

export default function CheckoutSuccessPage() {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const searchParams = useSearchParams()
  const currentUser = useSelector(selectCurrentUser)
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isAuthHydrated = useSelector(selectIsAuthHydrated)
  const recoveryStateRef = useRef<CheckoutRecoveryState | null>(null)
  const [recoveryState, setRecoveryState] =
    useState<CheckoutRecoveryState | null>(null)
  const [isRecoveryReady, setIsRecoveryReady] = useState(false)
  const [pollState, setPollState] = useState<
    'loading' | 'polling' | 'confirmed' | 'timeout' | 'missing' | 'error'
  >('loading')
  const [pollNonce, setPollNonce] = useState(0)
  const [orderStatus, setOrderStatus] = useState<OrderStatusDetails | null>(
    null
  )
  const [triggerGetOrderStatus] = useLazyGetOrderStatusQuery()
  const [verifyOrderPayment, { isLoading: isVerifyingPayment }] =
    useVerifyOrderPaymentMutation()
  const autoVerifyAttemptedRef = useRef(false)

  useEffect(() => {
    const storedRecoveryState = getCheckoutRecoveryState()
    recoveryStateRef.current = storedRecoveryState
    setRecoveryState(storedRecoveryState)
    setIsRecoveryReady(true)
  }, [])

  const orderIdFromQuery = useMemo(() => {
    return (
      parseOrderId(searchParams.get('order_id')) ??
      parseOrderId(searchParams.get('orderId'))
    )
  }, [searchParams])

  const resolvedOrderId = orderIdFromQuery ?? recoveryState?.orderId ?? null

  useEffect(() => {
    if (!isRecoveryReady) {
      return
    }

    if (!isAuthHydrated || !isAuthenticated) {
      return
    }

    if (resolvedOrderId === null) {
      setPollState('missing')
      return
    }

    let isCancelled = false

    const pollOrder = async () => {
      setPollState('polling')

      for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
        try {
          const nextStatus = await triggerGetOrderStatus(
            resolvedOrderId,
            false
          ).unwrap()

          if (isCancelled) {
            return
          }

          setOrderStatus(nextStatus)
          const nextRecoveryState = buildRecoveryState(
            recoveryStateRef.current,
            nextStatus
          )
          recoveryStateRef.current = nextRecoveryState
          setRecoveryState(nextRecoveryState)
          saveCheckoutRecoveryState(nextRecoveryState)

          if (nextStatus.order.status === 'confirmed') {
            setPollState('confirmed')
            dispatch(baseApi.util.invalidateTags(['Cart', 'Order']))
            return
          }

          if (
            nextStatus.order.status === 'failed' ||
            nextStatus.order.status === 'cancelled' ||
            nextStatus.order.payment_status === 'failed'
          ) {
            setPollState('error')
            return
          }
        } catch {
          if (!isCancelled) {
            setPollState('error')
          }
          return
        }

        await new Promise(resolve => {
          window.setTimeout(resolve, POLL_INTERVAL_MS)
        })
      }

      if (!isCancelled) {
        setPollState('timeout')
      }
    }

    void pollOrder()

    return () => {
      isCancelled = true
    }
  }, [
    dispatch,
    isAuthenticated,
    isAuthHydrated,
    isRecoveryReady,
    pollNonce,
    resolvedOrderId,
    triggerGetOrderStatus,
  ])

  const applyVerifiedOrderStatus = useCallback(
    (verifiedStatus: OrderStatusDetails): void => {
      setOrderStatus(verifiedStatus)
      const nextRecoveryState = buildRecoveryState(
        recoveryStateRef.current,
        verifiedStatus
      )
      recoveryStateRef.current = nextRecoveryState
      setRecoveryState(nextRecoveryState)
      saveCheckoutRecoveryState(nextRecoveryState)

      if (verifiedStatus.order.status === 'confirmed') {
        setPollState('confirmed')
        dispatch(baseApi.util.invalidateTags(['Cart', 'Order']))
        return
      }
      if (
        verifiedStatus.order.status === 'failed' ||
        verifiedStatus.order.status === 'cancelled' ||
        verifiedStatus.order.payment_status === 'failed'
      ) {
        setPollState('error')
        return
      }

      setPollState('timeout')
    },
    [dispatch]
  )

  useEffect(() => {
    autoVerifyAttemptedRef.current = false
  }, [resolvedOrderId, pollNonce])

  useEffect(() => {
    if (!isRecoveryReady || !isAuthHydrated || !isAuthenticated) {
      return
    }
    if (resolvedOrderId === null) {
      return
    }
    if (pollState !== 'timeout' && pollState !== 'error') {
      return
    }
    if (autoVerifyAttemptedRef.current) {
      return
    }
    autoVerifyAttemptedRef.current = true

    void (async () => {
      try {
        const verifiedStatus =
          await verifyOrderPayment(resolvedOrderId).unwrap()
        applyVerifiedOrderStatus(verifiedStatus)
      } catch {
        setPollState('error')
      }
    })()
  }, [
    applyVerifiedOrderStatus,
    isAuthHydrated,
    isAuthenticated,
    isRecoveryReady,
    pollState,
    resolvedOrderId,
    verifyOrderPayment,
  ])

  const isConfirmed = pollState === 'confirmed'
  const nextSteps = [
    {
      title: 'Check your email',
      description: currentUser?.email
        ? `We sent a confirmation to ${currentUser.email}`
        : 'Your order confirmation email is on the way.',
      icon: <EmailOutlinedIcon sx={{ color: '#00B093' }} />,
    },
    {
      title: 'eSIM being prepared',
      description:
        'Your eSIM is being prepared and will be delivered to your email shortly.',
      icon: <BoltRoundedIcon sx={{ color: '#00B093' }} />,
    },
    {
      title: 'Invoice generating',
      description: 'Your invoice is being generated and will arrive by email.',
      icon: <SimCardOutlinedIcon sx={{ color: '#00B093' }} />,
    },
  ]

  const handleVerifyPayment = async (): Promise<void> => {
    if (resolvedOrderId === null) {
      return
    }

    try {
      const verifiedStatus = await verifyOrderPayment(resolvedOrderId).unwrap()
      applyVerifiedOrderStatus(verifiedStatus)
    } catch {
      setPollState('error')
    }
  }

  return (
    <AuthGuard>
      <Box
        sx={{
          minHeight: '100vh',
          py: { xs: 4, md: 6 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background:
            'linear-gradient(180deg, rgba(248,250,252,0.96) 0%, rgba(255,255,255,1) 100%)',
        }}
      >
        <Container maxWidth='md'>
          <Card
            sx={{
              maxWidth: 600,
              mx: 'auto',
              borderRadius: 4,
              border: '1px solid rgba(23, 23, 23, 0.08)',
              boxShadow: '0px 20px 40px rgba(15, 23, 42, 0.06)',
            }}
          >
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack spacing={2.5} alignItems='center' textAlign='center'>
                <Box
                  sx={{
                    width: 96,
                    height: 96,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(0, 176, 147, 0.08)',
                  }}
                >
                  {isConfirmed ? (
                    <CheckCircleRoundedIcon
                      sx={{ fontSize: 80, color: '#00B093' }}
                    />
                  ) : (
                    <CircularProgress color='primary' size={52} />
                  )}
                </Box>

                <Stack spacing={1}>
                  <Typography variant='h4' fontWeight={900}>
                    {isConfirmed
                      ? 'Order Confirmed!'
                      : 'Processing Your Payment'}
                  </Typography>
                  <Typography variant='body1' color='text.secondary'>
                    {isConfirmed
                      ? 'Your eSIM is being prepared'
                      : 'Please wait while we confirm your payment and prepare your eSIM.'}
                  </Typography>
                </Stack>

                {pollState === 'missing' ? (
                  <Alert severity='warning' sx={{ width: '100%' }}>
                    We could not find your recent checkout state. Please check
                    your email for order confirmation.
                  </Alert>
                ) : null}

                {pollState === 'error' ? (
                  <Alert severity='warning' sx={{ width: '100%' }}>
                    We could not confirm the payment status yet. You can retry
                    this check or contact support.
                  </Alert>
                ) : null}

                {pollState === 'timeout' ? (
                  <Alert severity='info' sx={{ width: '100%' }}>
                    Payment confirmation is taking longer than usual. This
                    usually means Stripe has returned but webhook processing is
                    still finishing.
                  </Alert>
                ) : null}

                {orderStatus ? (
                  <Box
                    sx={{
                      width: '100%',
                      p: 2.5,
                      borderRadius: 3,
                      backgroundColor: 'rgba(0, 176, 147, 0.06)',
                      border: '1px solid rgba(0, 176, 147, 0.12)',
                    }}
                  >
                    <Stack spacing={0.5}>
                      <Typography variant='subtitle1' fontWeight={800}>
                        Order #{orderStatus.order.id}
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {getPlanName(orderStatus)} -{' '}
                        {formatCartCurrency(
                          orderStatus.order.amount,
                          orderStatus.order.currency
                        )}{' '}
                        {orderStatus.order.currency}
                      </Typography>
                    </Stack>
                  </Box>
                ) : null}

                <Stack spacing={2} width='100%' textAlign='left'>
                  <Typography variant='h6' fontWeight={800}>
                    What happens next?
                  </Typography>
                  {nextSteps.map(step => (
                    <Stack
                      key={step.title}
                      direction='row'
                      spacing={1.5}
                      alignItems='flex-start'
                    >
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: 2.5,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: 'rgba(0, 176, 147, 0.08)',
                          flexShrink: 0,
                        }}
                      >
                        {step.icon}
                      </Box>
                      <Stack spacing={0.25}>
                        <Typography variant='subtitle1' fontWeight={800}>
                          {step.title}
                        </Typography>
                        <Typography variant='body2' color='text.secondary'>
                          {step.description}
                        </Typography>
                      </Stack>
                    </Stack>
                  ))}
                </Stack>

                <Stack
                  spacing={1.25}
                  sx={{ width: '100%', alignSelf: 'stretch' }}
                >
                  {isConfirmed ? (
                    <Button
                      component={Link}
                      href='/'
                      variant='contained'
                      fullWidth
                      sx={{
                        py: 1.5,
                        textTransform: 'none',
                        fontWeight: 800,
                        borderRadius: 3,
                        bgcolor: '#00B093',
                        boxShadow: '0 4px 14px rgba(0, 176, 147, 0.15)',
                        '&:hover': {
                          bgcolor: '#009681',
                          boxShadow: '0 6px 20px rgba(0, 176, 147, 0.25)',
                        },
                      }}
                    >
                      Back to Home
                    </Button>
                  ) : (
                    <Button
                      fullWidth
                      variant='contained'
                      onClick={() => setPollNonce(value => value + 1)}
                      disabled={isVerifyingPayment}
                      sx={{
                        py: 1.5,
                        textTransform: 'none',
                        fontWeight: 800,
                        borderRadius: 3,
                        bgcolor: '#00B093',
                        boxShadow: '0 4px 14px rgba(0, 176, 147, 0.15)',
                        '&:hover': {
                          bgcolor: '#009681',
                          boxShadow: '0 6px 20px rgba(0, 176, 147, 0.25)',
                        },
                      }}
                    >
                      Refresh Status
                    </Button>
                  )}
                  {!isConfirmed &&
                  (pollState === 'timeout' || pollState === 'error') ? (
                    <Button
                      fullWidth
                      variant='outlined'
                      onClick={() => {
                        void handleVerifyPayment()
                      }}
                      disabled={isVerifyingPayment}
                      sx={{
                        py: 1.25,
                        textTransform: 'none',
                        fontWeight: 800,
                        borderRadius: 3,
                        borderColor: '#E2E8F0',
                        color: '#64748B',
                        '&:hover': {
                          borderColor: '#00B093',
                          color: '#00B093',
                          bgcolor: 'rgba(0, 176, 147, 0.05)',
                        },
                      }}
                    >
                      {isVerifyingPayment
                        ? 'Verifying Payment...'
                        : 'Verify Payment'}
                    </Button>
                  ) : null}
                  <Stack
                    direction='row'
                    flexWrap='wrap'
                    useFlexGap
                    spacing={1}
                    justifyContent='center'
                    sx={{
                      width: '100%',
                      columnGap: 1,
                      rowGap: 1,
                      pt: 0.25,
                    }}
                  >
                    <Button
                      component={Link}
                      href='/'
                      variant='outlined'
                      size='small'
                      startIcon={
                        <HomeOutlinedIcon
                          sx={{
                            ...secondaryActionButtonIconSx,
                            transform: 'translateY(1px)',
                          }}
                        />
                      }
                      sx={secondaryActionButtonSx}
                    >
                      <Box
                        component='span'
                        sx={{
                          display: 'inline-block',
                          lineHeight: 1,
                          transform: 'translateY(2px)',
                        }}
                      >
                        Back to Home
                      </Box>
                    </Button>
                    {pollState === 'error' ? (
                      <Button
                        variant='text'
                        size='small'
                        onClick={() => router.push('/checkout/failed')}
                        sx={{
                          textTransform: 'none',
                          fontWeight: 700,
                          minWidth: 0,
                          px: 1,
                          color: '#64748B',
                          '&:hover': {
                            color: '#FF063C',
                            bgcolor: 'rgba(255, 6, 60, 0.05)',
                          },
                        }}
                      >
                        Open Failure Recovery
                      </Button>
                    ) : null}
                  </Stack>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </AuthGuard>
  )
}
