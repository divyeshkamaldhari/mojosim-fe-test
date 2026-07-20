/**
 * Card brands we advertise for the Stripe Checkout purchase flow.
 * Our backend creates Stripe Checkout Sessions / Payment Intents for cards only
 * (no PayPal or other redirect wallets in our integration layer).
 */
export const STRIPE_CHECKOUT_CARD_BRANDS = [
  'Visa',
  'Mastercard',
  'Amex',
] as const

export type StripeCheckoutCardBrand =
  (typeof STRIPE_CHECKOUT_CARD_BRANDS)[number]
