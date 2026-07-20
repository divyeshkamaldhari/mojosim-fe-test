export type CartStatus = 'active' | 'empty'
export type CartPlanType = 'local' | 'regional' | 'global'

export interface CartDestination {
  country_code: string
  country_name: string
}

export interface CartItem {
  id: number
  plan_id: number
  plan_name: string
  plan_type: CartPlanType
  region_name: string | null
  flag_url: string
  data_mb: number
  validity_days: number
  unit_price: string
  currency: string
  quantity: number
  destinations: CartDestination[]
}

export interface MockCartState {
  id: number | null
  status: CartStatus
  expires_at: string | null
  items: CartItem[]
}

export interface MockOrderSummary {
  subtotal: string
  tax: string
  total: string
  currency: string
}

export interface RelatedPlan {
  id: number
  plan_name: string
  plan_type: CartPlanType
  flag_url: string
  data_mb: number
  validity_days: number
  selling_price: string
  currency: string
}

export interface CheckoutContactInfo {
  email: string
  phone: string
}

export const CART_RESERVATION_WINDOW_SECONDS = 20 * 60
export const mockCartBadgeCount = 1

export function createMockCart(): MockCartState {
  return {
    id: 1,
    status: 'active',
    expires_at: new Date(
      Date.now() + CART_RESERVATION_WINDOW_SECONDS * 1000
    ).toISOString(),
    items: [
      {
        id: 1,
        plan_id: 2,
        plan_name: '5GB Europe 30 Days',
        plan_type: 'regional',
        region_name: 'European Union and United Kingdom',
        flag_url: 'https://flagcdn.com/w80/eu.png',
        data_mb: 5120,
        validity_days: 30,
        unit_price: '19.99',
        currency: 'USD',
        quantity: 1,
        destinations: [
          { country_code: 'DE', country_name: 'Germany' },
          { country_code: 'FR', country_name: 'France' },
          { country_code: 'IT', country_name: 'Italy' },
          { country_code: 'ES', country_name: 'Spain' },
          { country_code: 'GB', country_name: 'United Kingdom' },
          { country_code: 'NL', country_name: 'Netherlands' },
          { country_code: 'AT', country_name: 'Austria' },
          { country_code: 'BE', country_name: 'Belgium' },
          { country_code: 'CH', country_name: 'Switzerland' },
          { country_code: 'SE', country_name: 'Sweden' },
        ],
      },
    ],
  }
}

export const mockCart = createMockCart()

export const mockEmptyCart: MockCartState = {
  id: null,
  status: 'empty',
  expires_at: null,
  items: [],
}

export const mockOrderSummary: MockOrderSummary = {
  subtotal: '19.99',
  tax: '0.00',
  total: '19.99',
  currency: 'USD',
}

export const mockRelatedPlans: RelatedPlan[] = [
  {
    id: 3,
    plan_name: '10GB Europe 30 Days',
    plan_type: 'regional',
    flag_url: 'https://flagcdn.com/w80/eu.png',
    data_mb: 10240,
    validity_days: 30,
    selling_price: '29.99',
    currency: 'USD',
  },
  {
    id: 1,
    plan_name: '1GB Europe 7 Days',
    plan_type: 'regional',
    flag_url: 'https://flagcdn.com/w80/eu.png',
    data_mb: 1024,
    validity_days: 7,
    selling_price: '9.99',
    currency: 'USD',
  },
]

export const mockCheckoutContact: CheckoutContactInfo = {
  email: 'sara.ahmed@email.com',
  phone: '+971 50 123 4567',
}

export const mockCheckoutOrder = {
  orderId: 3,
  planName: '5GB Europe 30 Days',
  amount: '19.99',
  currency: 'USD',
  email: mockCheckoutContact.email,
}

export function formatCartCurrency(amount: string, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(Number(amount))
}

export function formatDataAmount(dataMb: number): string {
  if (dataMb >= 1024) {
    const dataGb = dataMb / 1024
    return `${dataGb % 1 === 0 ? dataGb.toFixed(0) : dataGb.toFixed(1)} GB`
  }

  return `${dataMb} MB`
}

export function formatPlanType(planType: CartPlanType): string {
  switch (planType) {
    case 'local':
      return 'Local'
    case 'regional':
      return 'Regional'
    default:
      return 'Global'
  }
}

export function getCartItemCount(cart: MockCartState): number {
  return cart.items.reduce((count, item) => count + item.quantity, 0)
}

export function getOrderSummaryForCart(cart: MockCartState): MockOrderSummary {
  if (cart.items.length === 0) {
    return {
      subtotal: '0.00',
      tax: '0.00',
      total: '0.00',
      currency: mockOrderSummary.currency,
    }
  }

  return mockOrderSummary
}
