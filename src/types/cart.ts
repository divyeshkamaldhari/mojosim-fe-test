export type CartStatus = 'active' | 'converted' | 'abandoned' | 'empty'
export type CartPlanType = 'local' | 'regional' | 'global'

export type CartDestination = {
  country_code: string
  country_name: string
  flag_url: string | null
}

export type CartItem = {
  id: number
  plan_id: number
  plan_name: string
  plan_type: CartPlanType
  region_name: string | null
  flag_url: string | null
  data_mb: number
  data_label: string | null
  validity_days: number
  quantity: number
  unit_price: string
  currency: string
  destinations: CartDestination[]
}

export type CartSummary = {
  subtotal: string
  tax: string
  total: string
  currency: string
  discount?: string
  discount_percent?: number
}

export type Cart = {
  id: number | null
  status: CartStatus
  expires_at: string | null
  items: CartItem[]
  summary: CartSummary
}

export type UpsertCartItemRequest = {
  plan_id: number
  quantity?: number
}
