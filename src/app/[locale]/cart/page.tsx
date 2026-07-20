'use client'

import CartCountdown from '@/components/cart/CartCountdown'
import CartItemCard from '@/components/cart/CartItemCard'
import CoverageModal from '@/components/cart/CoverageModal'
import EmptyCartView from '@/components/cart/EmptyCartView'
import OrderSummaryCard from '@/components/cart/OrderSummaryCard'
import RelatedPlanCard from '@/components/cart/RelatedPlanCard'
import { useActiveCart } from '@/hooks/useActiveCart'
import { useSuggestedPlans } from '@/hooks/useSuggestedPlans'
import type { Cart, CartItem } from '@/types/cart'
import {
  Alert,
  Box,
  Button,
  Container,
  CircularProgress,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

const EMPTY_CART: Cart = {
  id: null,
  status: 'empty',
  expires_at: null,
  items: [],
  summary: {
    subtotal: '0.00',
    tax: '0.00',
    total: '0.00',
    currency: 'USD',
  },
}

const getCartItemCount = (cart: Cart): number => {
  return cart.items.reduce((count, item) => count + item.quantity, 0)
}

export default function CartPage() {
  const searchParams = useSearchParams()
  const {
    cart: liveCart,
    isLoading,
    isFetching,
    isError,
    refetch,
    isAuthHydrated,
    addOrReplaceCartItem,
    deleteActiveCart,
    isAdding,
    isDeleting,
  } = useActiveCart()
  const [isExpired, setIsExpired] = useState(false)
  const [coverageItem, setCoverageItem] = useState<CartItem | null>(null)
  const [showPlanUpdated, setShowPlanUpdated] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const autoCreateHandledRef = useRef(false)

  const cart = liveCart ?? EMPTY_CART
  const relatedMutationInFlight = isAdding || isDeleting
  const requestedPlanId = useMemo(() => {
    const rawPlanId = searchParams.get('plan_id') ?? searchParams.get('planId')
    if (!rawPlanId) {
      return null
    }

    const planId = Number(rawPlanId)
    return Number.isInteger(planId) && planId > 0 ? planId : null
  }, [searchParams])

  const itemCount = useMemo(() => getCartItemCount(cart), [cart])
  const orderSummary = cart.summary
  const primaryCartItem = cart.items[0] ?? null
  const excludePlanIds = useMemo(
    () => cart.items.map(item => item.plan_id),
    [cart.items]
  )
  const { plans: suggestedPlans, isLoading: suggestedPlansLoading } =
    useSuggestedPlans({
      cartItem: primaryCartItem,
      excludePlanIds,
      limit: 2,
    })

  useEffect(() => {
    if (
      !isAuthHydrated ||
      requestedPlanId === null ||
      autoCreateHandledRef.current ||
      isLoading ||
      isFetching ||
      relatedMutationInFlight
    ) {
      return
    }

    const existingItem = cart.items.find(
      item => item.plan_id === requestedPlanId
    )
    if (existingItem) {
      autoCreateHandledRef.current = true
      return
    }

    autoCreateHandledRef.current = true
    void addOrReplaceCartItem({ plan_id: requestedPlanId })
  }, [
    isAuthHydrated,
    requestedPlanId,
    cart.items,
    isLoading,
    isFetching,
    relatedMutationInFlight,
    addOrReplaceCartItem,
  ])

  const handleRemoveItem = (_itemId: number) => {
    if (cart.items.length === 1) {
      void deleteActiveCart()
    } else {
      // In a real multi-item cart, call remove mutation.
      // For MojoSim (single-item focus), we can just delete.
      void deleteActiveCart()
    }
  }

  const handleReplacePlan = async (planId: number) => {
    try {
      await addOrReplaceCartItem({ plan_id: planId })
      setShowPlanUpdated(true)
    } catch {
      setErrorMessage('Could not update your plan. Please try again.')
    }
  }

  const handleQuantityChange = async (item: CartItem, quantity: number) => {
    if (quantity === item.quantity) return
    try {
      await addOrReplaceCartItem({ plan_id: item.plan_id, quantity })
    } catch {
      setErrorMessage('Could not update eSIM quantity. Please try again.')
    }
  }

  return (
    <>
      <Box
        component='main'
        sx={{
          minHeight: '100vh',
          pt: '122px', // Explicitly clear the 122px fixed navbar
          bgcolor: '#F8FAFC',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Container
          maxWidth='lg'
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent:
              cart.items.length === 0 || (isLoading && !isAuthHydrated)
                ? 'center'
                : 'flex-start',
            pt: { xs: 2, md: 3 },
            pb: { xs: 6, md: 10 },
          }}
        >
          {isLoading && !isAuthHydrated ? (
            <Stack
              alignItems='center'
              justifyContent='center'
              sx={{ flex: 1, py: 10 }}
            >
              <CircularProgress color='primary' />
            </Stack>
          ) : cart.items.length === 0 ? (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <EmptyCartView />
            </Box>
          ) : (
            <Stack spacing={6}>
              {/* Page Header */}
              <Stack spacing={2}>
                <Stack direction='row' spacing={1.5} alignItems='center'>
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#00B093', // MojoSim Green
                    }}
                  />
                  <Typography
                    sx={{
                      fontFamily: 'var(--font-geist-mono), monospace',
                      fontSize: 11,
                      letterSpacing: '0.15em',
                      textTransform: 'uppercase',
                      fontWeight: 800,
                      color: '#008a74',
                    }}
                  >
                    Checkout · Step 1 Of 2
                  </Typography>
                </Stack>
                <Stack
                  direction='row'
                  spacing={2}
                  alignItems='baseline'
                  flexWrap='wrap'
                >
                  <Typography
                    variant='h4'
                    fontWeight={900}
                    sx={{
                      fontSize: { xs: 28, md: 40 },
                      letterSpacing: '-0.03em',
                      lineHeight: 1.1,
                      color: '#101828',
                    }}
                  >
                    Almost there — Review your{' '}
                    <Box component='span' sx={{ color: '#00B093' }}>
                      Plan
                    </Box>
                    .
                  </Typography>
                  <Typography
                    variant='body2'
                    sx={{
                      fontFamily: 'var(--font-geist-mono), monospace',
                      fontSize: 13,
                      letterSpacing: '0.04em',
                      fontWeight: 600,
                      color: '#64748B',
                    }}
                  >
                    {itemCount} {itemCount === 1 ? 'Item' : 'Items'}
                  </Typography>
                </Stack>
                <Typography
                  variant='body1'
                  sx={{
                    maxWidth: 640,
                    fontSize: '1.05rem',
                    color: '#475467',
                    lineHeight: 1.6,
                  }}
                >
                  Review your selection, verify coverage, and proceed to secure
                  checkout. Your reservation holds your plan price for the
                  countdown shown below.
                </Typography>
              </Stack>

              {isError && !liveCart ? (
                <Alert
                  severity='warning'
                  sx={{ borderRadius: 3, border: '1px solid #FEF3C7' }}
                  action={
                    <Button
                      color='inherit'
                      size='small'
                      onClick={() => void refetch()}
                      sx={{ fontWeight: 800, textTransform: 'none' }}
                    >
                      Retry
                    </Button>
                  }
                >
                  We could not load your cart right now.
                </Alert>
              ) : null}

              {cart.status === 'active' ? (
                <CartCountdown
                  expiresAt={cart.expires_at}
                  onExpireChange={setIsExpired}
                />
              ) : null}

              {/* Main layout: items + summary */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    lg: '1fr 380px',
                  },
                  gap: { xs: 4, lg: 6 },
                  alignItems: 'start',
                }}
              >
                <Stack spacing={4} sx={{ minWidth: 0 }}>
                  <Stack spacing={2.5}>
                    {cart.items.map(item => (
                      <CartItemCard
                        key={item.id}
                        item={item}
                        onRemove={handleRemoveItem}
                        onShowCoverage={setCoverageItem}
                        onQuantityChange={quantity =>
                          void handleQuantityChange(item, quantity)
                        }
                        isQuantityUpdating={isAdding}
                      />
                    ))}
                  </Stack>

                  {/* You might also like */}
                  <Stack spacing={3}>
                    <Stack
                      direction='row'
                      justifyContent='space-between'
                      alignItems='baseline'
                    >
                      <Typography
                        variant='h5'
                        fontWeight={800}
                        sx={{ fontSize: 20, color: '#101828' }}
                      >
                        You Might Also Like
                      </Typography>
                      <Typography
                        variant='caption'
                        sx={{
                          fontSize: 11,
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                          fontWeight: 700,
                          color: '#64748B',
                        }}
                      >
                        Suggested Plans
                      </Typography>
                    </Stack>
                    {suggestedPlansLoading ? (
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          py: 4,
                        }}
                      >
                        <CircularProgress size={28} color='primary' />
                      </Box>
                    ) : suggestedPlans.length === 0 ? (
                      <Typography variant='body2' color='text.secondary'>
                        No suggested plans for your destination right now.
                      </Typography>
                    ) : (
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: 'repeat(2, 82%)',
                            md: 'repeat(2, minmax(0, 1fr))',
                          },
                          gap: 2.5,
                          overflowX: { xs: 'auto', md: 'visible' },
                          pb: { xs: 2, md: 0 },
                        }}
                      >
                        {suggestedPlans.map(plan => (
                          <RelatedPlanCard
                            key={plan.id}
                            plan={plan}
                            onAddToCart={handleReplacePlan}
                          />
                        ))}
                      </Box>
                    )}
                  </Stack>
                </Stack>

                <Box>
                  <OrderSummaryCard
                    cart={cart}
                    summary={orderSummary}
                    actionLabel='Proceed To Checkout'
                    actionHref='/checkout'
                    actionDisabled={cart.items.length === 0 || isExpired}
                    sticky
                  />
                </Box>
              </Box>
            </Stack>
          )}
        </Container>
      </Box>

      <CoverageModal
        open={Boolean(coverageItem)}
        onClose={() => setCoverageItem(null)}
        item={coverageItem}
      />

      <Snackbar
        open={showPlanUpdated}
        autoHideDuration={1800}
        onClose={() => setShowPlanUpdated(false)}
        message='Plan updated in cart'
      />

      <Snackbar
        open={Boolean(errorMessage)}
        autoHideDuration={3000}
        onClose={() => setErrorMessage(null)}
        message={errorMessage}
      />
    </>
  )
}
