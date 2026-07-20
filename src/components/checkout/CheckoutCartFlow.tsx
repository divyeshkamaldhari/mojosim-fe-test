'use client'

import CheckoutDetailsForm, {
  type CheckoutDetailsFormValues,
} from '@/components/checkout/CheckoutDetailsForm'
import CheckoutOrderSummary from '@/components/checkout/CheckoutOrderSummary'
import CheckoutPageShell from '@/components/checkout/CheckoutPageShell'
import CheckoutPaymentSection from '@/components/checkout/CheckoutPaymentSection'
import CheckoutStepper from '@/components/checkout/CheckoutStepper'
import CartCountdown from '@/components/cart/CartCountdown'
import {
  clearCheckoutRecoveryState,
  getCheckoutRecoveryState,
  saveCheckoutRecoveryState,
} from '@/app/lib/checkout-storage'
import {
  clearCheckoutContactDraft,
  getCheckoutContactDraft,
  saveCheckoutContactDraft,
} from '@/app/lib/checkout-contact-storage'
import { formatCartCurrency } from '@/lib/mock/cart.mock'
import { useActiveCart } from '@/hooks/useActiveCart'
import { Link, useRouter } from '@/i18n/routing'
import { useIdentifyCheckoutMutation } from '@/store/api/checkoutApi'
import {
  useCreateOrderMutation,
  useRefreshOrderPaymentIntentMutation,
} from '@/store/api/orderApi'
import { useValidatePromoCodeMutation } from '@/store/api/promoCodeApi'
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from '@/store/slices/authSlice'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material'
import { useLocale } from 'next-intl'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import type { Cart, CartSummary } from '@/types/cart'

const createIdempotencyKey = (): string => globalThis.crypto.randomUUID()

const isValidCheckoutEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

type CheckoutStep = 'details' | 'payment'

type AppliedPromo = {
  code: string
  discount_percent: number
  subtotal: string
  discount_amount: string
  total: string
}

const getApiErrorMessage = (err: unknown): string | null => {
  if (!err || typeof err !== 'object' || !('data' in err)) {
    return null
  }
  const data = (err as { data?: { error?: { message?: string | string[] } } })
    .data
  const message = data?.error?.message
  if (typeof message === 'string' && message.length > 0) {
    return message
  }
  if (Array.isArray(message) && message.length > 0) {
    return message.join(', ')
  }
  return null
}

export default function CheckoutCartFlow() {
  const router = useRouter()
  const locale = useLocale()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const user = useSelector(selectCurrentUser)

  const {
    cart: liveCart,
    isLoading: isCartLoading,
    isFetching: isCartFetching,
    isError: isCartError,
    refetch: refetchCart,
  } = useActiveCart()

  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>('details')
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<number | null>(null)
  const [isPreparingPayment, setIsPreparingPayment] = useState(false)
  const [isExpired, setIsExpired] = useState(false)
  const [contactDetails, setContactDetails] =
    useState<CheckoutDetailsFormValues | null>(null)
  const [draftEmail, setDraftEmail] = useState(() => {
    const draft = getCheckoutContactDraft()
    return draft?.email?.trim() ?? ''
  })
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null)
  const [promoError, setPromoError] = useState<string | null>(null)
  const [isRecoveryReady, setIsRecoveryReady] = useState(false)

  // Snapshotted cart to prevent "Empty Cart" UI during transitions
  const [snapshotCart, setSnapshotCart] = useState<Cart | null>(null)

  const idempotencyKeyRef = useRef<string>('')
  const autoPrepareAttemptedRef = useRef(false)
  const initializedCartIdRef = useRef<number | null>(null)

  const [identifyCheckout, { isLoading: isIdentifying }] =
    useIdentifyCheckoutMutation()
  const [createOrder] = useCreateOrderMutation()
  const [refreshPaymentIntent] = useRefreshOrderPaymentIntentMutation()
  const [validatePromoCode, { isLoading: isValidatingPromo }] =
    useValidatePromoCodeMutation()

  // Use snapshot cart if available, otherwise live cart
  const activeCart = snapshotCart ?? liveCart
  const checkoutEmail = useMemo(() => {
    const candidates = [
      contactDetails?.email?.trim(),
      draftEmail.trim(),
      getCheckoutContactDraft()?.email?.trim(),
      isAuthenticated ? user?.email?.trim() : null,
    ]

    for (const candidate of candidates) {
      if (candidate && isValidCheckoutEmail(candidate)) {
        return candidate
      }
    }

    return null
  }, [contactDetails, draftEmail, isAuthenticated, user?.email])

  const orderSummary = useMemo((): CartSummary => {
    const base = activeCart.summary
    if (!appliedPromo) {
      return base
    }
    return {
      ...base,
      subtotal: appliedPromo.subtotal,
      discount: appliedPromo.discount_amount,
      discount_percent: appliedPromo.discount_percent,
      total: appliedPromo.total,
    }
  }, [activeCart.summary, appliedPromo])
  const canCheckout =
    activeCart.id !== null &&
    activeCart.items.length > 0 &&
    !isCartFetching &&
    !isExpired

  const returnUrl = useMemo(() => {
    if (orderId === null || typeof globalThis.location === 'undefined') {
      return ''
    }
    return `${globalThis.location.origin}/${locale}/checkout/success?order_id=${orderId}`
  }, [locale, orderId])

  const defaultContactValues = useMemo(() => {
    const draft = getCheckoutContactDraft()
    if (draft) {
      return draft
    }
    if (isAuthenticated && user) {
      return {
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        country: '',
        address_line1: '',
        postal_code: '',
        city: '',
        state: '',
        phone: '',
      }
    }
    return undefined
  }, [isAuthenticated, user])

  useEffect(() => {
    setAppliedPromo(null)
    setPromoError(null)
  }, [checkoutEmail])

  const handleApplyPromo = useCallback(
    async (code: string) => {
      setPromoError(null)
      if (!checkoutEmail) {
        setPromoError(
          'Enter your email in checkout details to apply a promo code.'
        )
        return
      }

      const subtotal = Number.parseFloat(activeCart.summary.subtotal)
      if (!Number.isFinite(subtotal) || subtotal <= 0) {
        setPromoError('Unable to validate promo code for this cart.')
        return
      }

      try {
        const result = await validatePromoCode({
          code,
          email: checkoutEmail,
          subtotal,
        }).unwrap()
        setAppliedPromo({
          code: result.data.promo_code,
          discount_percent: result.data.discount_percent,
          subtotal: result.data.subtotal,
          discount_amount: result.data.discount_amount,
          total: result.data.total,
        })
      } catch (err: unknown) {
        setAppliedPromo(null)
        setPromoError(
          getApiErrorMessage(err) ?? 'This promo code could not be applied.'
        )
      }
    },
    [activeCart.summary.subtotal, checkoutEmail, validatePromoCode]
  )

  const handleRemovePromo = useCallback(() => {
    setAppliedPromo(null)
    setPromoError(null)
  }, [])

  useEffect(() => {
    if (liveCart.id === null) {
      return
    }
    if (initializedCartIdRef.current === liveCart.id) {
      return
    }

    initializedCartIdRef.current = liveCart.id
    const recovery = getCheckoutRecoveryState()
    const recoveryMatchesCart =
      recovery !== null &&
      recovery.cartId !== null &&
      recovery.cartId === liveCart.id

    if (recoveryMatchesCart) {
      idempotencyKeyRef.current = recovery.idempotencyKey
    } else {
      if (recovery !== null) {
        clearCheckoutRecoveryState()
      }
      idempotencyKeyRef.current = createIdempotencyKey()
    }

    autoPrepareAttemptedRef.current = false
    setClientSecret(null)
    setOrderId(null)
    setCheckoutError(null)

    // ONLY reset to 'details' if we aren't already in the middle of a flow (Payment)
    // This prevents the UI from jumping back to Step 1 after login/merge.
    if (checkoutStep === 'details') {
      setCheckoutStep('details')
    }

    setSnapshotCart(null) // Reset snapshot when a new cart is loaded
    setIsRecoveryReady(true)
  }, [liveCart.id, checkoutStep])

  const preparePayment = useCallback(async () => {
    if (
      !activeCart.id ||
      !contactDetails ||
      idempotencyKeyRef.current.length === 0
    ) {
      return
    }

    setCheckoutError(null)
    setIsPreparingPayment(true)

    try {
      const paymentSession = await createOrder({
        cart_id: activeCart.id,
        idempotency_key: idempotencyKeyRef.current,
        ...(appliedPromo ? { promo_code: appliedPromo.code } : {}),
        contact: {
          email: contactDetails.email,
          first_name: contactDetails.first_name,
          last_name: contactDetails.last_name,
          phone: contactDetails.phone?.trim()
            ? contactDetails.phone.trim()
            : null,
          billing: {
            country: contactDetails.country,
            address_line1: contactDetails.address_line1,
            postal_code: contactDetails.postal_code,
            city: contactDetails.city,
            state: contactDetails.state?.trim()
              ? contactDetails.state.trim()
              : null,
          },
        },
      }).unwrap()

      if (paymentSession.order.status === 'confirmed') {
        clearCheckoutRecoveryState()
        router.push(`/checkout/success?order_id=${paymentSession.order.id}`)
        return
      }

      if (paymentSession.order.status !== 'pending') {
        clearCheckoutRecoveryState()
        idempotencyKeyRef.current = createIdempotencyKey()
        setCheckoutError(
          'This checkout session is no longer active. Click Retry to start a new payment.'
        )
        return
      }

      let secret = paymentSession.client_secret
      if (!secret) {
        const refreshed = await refreshPaymentIntent(
          paymentSession.order.id
        ).unwrap()
        secret = refreshed.client_secret
      }

      if (!secret) {
        setCheckoutError(
          'We could not start secure payment. Click Retry to try again.'
        )
        return
      }

      saveCheckoutRecoveryState({
        orderId: paymentSession.order.id,
        cartId: paymentSession.order.cart_id,
        idempotencyKey: idempotencyKeyRef.current,
        createdAt: new Date().toISOString(),
      })

      setOrderId(paymentSession.order.id)
      setClientSecret(secret)
    } catch {
      setCheckoutError(
        'We could not start secure payment. Please review your cart and try again.'
      )
    } finally {
      setIsPreparingPayment(false)
    }
  }, [
    activeCart.id,
    appliedPromo,
    contactDetails,
    createOrder,
    refreshPaymentIntent,
    router,
  ])

  useEffect(() => {
    if (
      checkoutStep !== 'payment' ||
      !isRecoveryReady ||
      !canCheckout ||
      clientSecret !== null ||
      isPreparingPayment ||
      autoPrepareAttemptedRef.current ||
      contactDetails === null
    ) {
      return
    }

    autoPrepareAttemptedRef.current = true
    void preparePayment()
  }, [
    checkoutStep,
    isRecoveryReady,
    canCheckout,
    clientSecret,
    isPreparingPayment,
    preparePayment,
    contactDetails,
  ])

  const handleIdentifyAndContinue = async (
    values: CheckoutDetailsFormValues
  ) => {
    setCheckoutError(null)
    saveCheckoutContactDraft({
      email: values.email,
      first_name: values.first_name,
      last_name: values.last_name,
      country: values.country,
      address_line1: values.address_line1,
      postal_code: values.postal_code,
      city: values.city,
      state: values.state ?? '',
      phone: values.phone ?? '',
    })

    try {
      // 1. Identify user to save draft and move cart
      const result = await identifyCheckout({
        email: values.email,
        first_name: values.first_name,
        last_name: values.last_name,
        phone: values.phone?.trim() ? values.phone.trim() : null,
        locale,
        currency: activeCart.summary.currency,
      }).unwrap()

      // Capture the cart snapshot from the response to prevent it going "empty"
      // while we are transitioning to payment.
      if (result.cart) {
        setSnapshotCart(result.cart)
      }

      setContactDetails(values)
      setCheckoutStep('payment')
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } }
      setCheckoutError(
        error.data?.message ||
          'We could not process your details. Please check the form and try again.'
      )
    }
  }

  const handleRetryPreparePayment = () => {
    clearCheckoutRecoveryState()
    idempotencyKeyRef.current = createIdempotencyKey()
    autoPrepareAttemptedRef.current = false
    void preparePayment()
  }

  const handlePaymentSuccess = () => {
    clearCheckoutContactDraft()
    if (orderId === null) {
      return
    }
    router.push(`/checkout/success?order_id=${orderId}`)
  }

  const renderActiveStep = () => {
    switch (checkoutStep) {
      case 'details':
        return (
          <CheckoutDetailsForm
            defaultValues={defaultContactValues}
            isSubmitting={isIdentifying}
            onEmailChange={setDraftEmail}
            onSubmit={values => void handleIdentifyAndContinue(values)}
          />
        )
      case 'payment':
        if (
          activeCart.items.length === 0 &&
          !isPreparingPayment &&
          clientSecret === null &&
          !isCartFetching
        ) {
          return (
            <Stack spacing={3}>
              <Alert
                severity='info'
                sx={{ borderRadius: 3, border: '1px solid #DBEAFE' }}
              >
                This cart was already purchased
              </Alert>
              <Button
                variant='text'
                onClick={() => {
                  autoPrepareAttemptedRef.current = false
                  setCheckoutStep('details')
                }}
                sx={{
                  alignSelf: 'flex-start',
                  color: '#64748B',
                  fontWeight: 600,
                  textTransform: 'none',
                  '&:hover': { bgcolor: 'transparent', color: '#101828' },
                }}
              >
                ← Edit Information
              </Button>
            </Stack>
          )
        }

        return (
          <Stack spacing={3}>
            <CheckoutPaymentSection
              isLoading={isPreparingPayment}
              clientSecret={clientSecret}
              returnUrl={returnUrl}
              submitLabel={`Pay ${formatCartCurrency(orderSummary.total, orderSummary.currency)} ${orderSummary.currency}`}
              onSuccess={handlePaymentSuccess}
              onError={message => setCheckoutError(message)}
            />

            <Button
              variant='text'
              onClick={() => {
                autoPrepareAttemptedRef.current = false
                setCheckoutStep('details')
              }}
              sx={{
                alignSelf: 'flex-start',
                color: '#64748B',
                fontWeight: 600,
                textTransform: 'none',
                '&:hover': { bgcolor: 'transparent', color: '#101828' },
              }}
            >
              ← Edit Information
            </Button>
          </Stack>
        )
    }
  }

  if (isCartLoading) {
    return (
      <Stack
        alignItems='center'
        justifyContent='center'
        sx={{ minHeight: '50vh' }}
      >
        <CircularProgress color='primary' />
      </Stack>
    )
  }

  // Only show "Empty Cart" UI if we are in the first step and there's no data.
  // This prevents the page from flickering or breaking during Payment transitions.
  if (activeCart.items.length === 0 && checkoutStep === 'details') {
    return (
      <Stack
        alignItems='center'
        spacing={2}
        sx={{ minHeight: '50vh', pt: 6, px: 2 }}
      >
        <Typography variant='h5' fontWeight={800}>
          Your cart is empty
        </Typography>
        <Button component={Link} href='/destinations' variant='contained'>
          Browse plans
        </Button>
      </Stack>
    )
  }

  const activeStepperStep = () => {
    if (checkoutStep === 'details') return 'information'
    return 'payment'
  }

  return (
    <CheckoutPageShell
      main={
        <>
          <Box>
            <Typography
              variant='h4'
              fontWeight={800}
              color='#101828'
              sx={{
                mb: 1.5,
                fontSize: { xs: '1.75rem', md: '2.125rem' },
                letterSpacing: '-0.02em',
              }}
            >
              Secure Checkout
            </Typography>
            <CheckoutStepper activeStep={activeStepperStep()} />
          </Box>

          <Stack spacing={{ xs: 2.5, md: 3.5 }}>
            {activeCart.expires_at ? (
              <CartCountdown
                expiresAt={activeCart.expires_at}
                onExpireChange={setIsExpired}
              />
            ) : null}

            {isCartError && checkoutStep === 'details' ? (
              <Alert
                severity='warning'
                sx={{ borderRadius: 3, border: '1px solid #FEF3C7' }}
                action={
                  <Button
                    color='inherit'
                    size='small'
                    onClick={() => void refetchCart()}
                  >
                    Retry
                  </Button>
                }
              >
                We could not load your cart. Please try again.
              </Alert>
            ) : null}

            {checkoutError ? (
              <Alert
                severity='error'
                sx={{ borderRadius: 3, border: '1px solid #FEE2E2' }}
                action={
                  checkoutStep === 'payment' ? (
                    <Button
                      color='inherit'
                      size='small'
                      onClick={handleRetryPreparePayment}
                      disabled={isPreparingPayment}
                    >
                      Retry
                    </Button>
                  ) : undefined
                }
              >
                {checkoutError}
              </Alert>
            ) : null}

            {renderActiveStep()}
          </Stack>
        </>
      }
      aside={
        <CheckoutOrderSummary
          cart={activeCart}
          summary={orderSummary}
          checkoutEmail={checkoutEmail}
          appliedPromoCode={appliedPromo?.code ?? null}
          promoError={promoError}
          isValidatingPromo={isValidatingPromo}
          onApplyPromo={handleApplyPromo}
          onRemovePromo={handleRemovePromo}
        />
      }
    />
  )
}
