'use client'

import AuthGuard from '@/components/auth/AuthGuard'
import {
  getCheckoutRecoveryState,
  type CheckoutRecoveryState,
} from '@/app/lib/checkout-storage'
import { Link, useRouter } from '@/i18n/routing'
import { useGetOrderStatusQuery } from '@/store/api/orderApi'
import {
  selectIsAuthenticated,
  selectIsAuthHydrated,
} from '@/store/slices/authSlice'
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded'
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
import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'

const FAILURE_REASONS = [
  'Insufficient funds',
  'Card declined by bank',
  'Incorrect card details',
  'Expired card',
]

function parseOrderId(value: string | null): number | null {
  if (!value) {
    return null
  }

  const orderId = Number(value)
  return Number.isInteger(orderId) && orderId > 0 ? orderId : null
}

export default function CheckoutFailedPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isAuthHydrated = useSelector(selectIsAuthHydrated)
  const [recoveryState, setRecoveryState] =
    useState<CheckoutRecoveryState | null>(null)

  useEffect(() => {
    setRecoveryState(getCheckoutRecoveryState())
  }, [])

  const orderIdFromQuery = useMemo(() => {
    return (
      parseOrderId(searchParams.get('order_id')) ??
      parseOrderId(searchParams.get('orderId'))
    )
  }, [searchParams])

  const resolvedOrderId = orderIdFromQuery ?? recoveryState?.orderId ?? null

  const {
    data: orderStatus,
    isLoading: isStatusLoading,
    isError: isStatusError,
    refetch,
  } = useGetOrderStatusQuery(resolvedOrderId ?? 0, {
    skip: !isAuthHydrated || !isAuthenticated || resolvedOrderId === null,
  })

  useEffect(() => {
    if (
      orderStatus?.order.status !== 'confirmed' ||
      resolvedOrderId === null ||
      isStatusLoading
    ) {
      return
    }
    void router.replace(`/checkout/success?order_id=${resolvedOrderId}`)
  }, [isStatusLoading, orderStatus?.order.status, resolvedOrderId, router])

  const canRetryPayment =
    orderStatus?.order.status === 'pending' &&
    orderStatus.can_retry_payment === true

  return (
    <AuthGuard>
      <Box
        sx={{
          minHeight: '100vh',
          py: { xs: 6, md: 10 },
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
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Stack spacing={3} alignItems='center' textAlign='center'>
                <Box
                  sx={{
                    width: 96,
                    height: 96,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(255, 6, 60, 0.08)',
                  }}
                >
                  <ErrorOutlineRoundedIcon
                    sx={{ fontSize: 80, color: '#FF063C' }}
                  />
                </Box>

                <Stack spacing={1}>
                  <Typography variant='h4' fontWeight={900}>
                    Payment Not Completed
                  </Typography>
                  <Typography variant='body1' color='text.secondary'>
                    We could not confirm that your payment completed. Your card
                    may not have been charged.
                  </Typography>
                </Stack>

                {isStatusLoading ? (
                  <CircularProgress color='primary' size={28} />
                ) : null}

                {isStatusError ? (
                  <Alert severity='warning' sx={{ width: '100%' }}>
                    We could not load your latest payment status. You can retry,
                    return to cart, or check your orders dashboard.
                  </Alert>
                ) : null}

                <Stack spacing={1} width='100%' textAlign='left'>
                  <Typography variant='subtitle1' fontWeight={800}>
                    Common reasons:
                  </Typography>
                  {FAILURE_REASONS.map(reason => (
                    <Typography
                      key={reason}
                      variant='body2'
                      color='text.secondary'
                    >
                      • {reason}
                    </Typography>
                  ))}
                </Stack>

                <Stack
                  spacing={1.25}
                  sx={{ width: '100%', alignSelf: 'stretch' }}
                >
                  <Button
                    fullWidth
                    variant='contained'
                    onClick={() => router.push('/checkout')}
                    disabled={isStatusLoading}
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
                    {orderStatus?.order.status === 'confirmed'
                      ? 'Open Success Page'
                      : canRetryPayment
                        ? 'Return to Checkout'
                        : 'Try Checkout Again'}
                  </Button>
                  <Stack
                    direction='row'
                    flexWrap='wrap'
                    useFlexGap
                    spacing={1}
                    justifyContent='center'
                    sx={{ width: '100%', columnGap: 1, rowGap: 1, pt: 0.25 }}
                  >
                    <Button
                      component={Link}
                      href='/cart'
                      variant='outlined'
                      size='small'
                      sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 700,
                        borderColor: '#E2E8F0',
                        color: '#64748B',
                        '&:hover': {
                          borderColor: '#00B093',
                          color: '#00B093',
                          bgcolor: 'rgba(0, 176, 147, 0.05)',
                        },
                      }}
                    >
                      Return to Cart
                    </Button>
                    <Button
                      component={Link}
                      href='/dashboard/orders'
                      variant='text'
                      size='small'
                      sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 700,
                        color: '#64748B',
                        '&:hover': {
                          color: '#00B093',
                          bgcolor: 'rgba(0, 176, 147, 0.05)',
                        },
                      }}
                    >
                      View Orders
                    </Button>
                    {/*
                    <Button
                      component={Link}
                      href='/dashboard/support'
                      variant='text'
                      size='small'
                      sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 700,
                        color: '#64748B',
                        '&:hover': {
                          color: '#00B093',
                          bgcolor: 'rgba(0, 176, 147, 0.05)',
                        },
                      }}
                    >
                      Contact Support
                    </Button>
                    */}
                    {isStatusError ? (
                      <Button
                        variant='text'
                        size='small'
                        onClick={() => void refetch()}
                        sx={{
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 700,
                          color: '#00B093',
                          '&:hover': {
                            bgcolor: 'rgba(0, 176, 147, 0.05)',
                          },
                        }}
                      >
                        Retry Status Check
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
