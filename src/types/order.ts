export type OrderStatus =
  'pending' | 'confirmed' | 'failed' | 'refunded' | 'cancelled'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export type CustomerRefundRequestStatus =
  | 'airalo_queued'
  | 'airalo_pending'
  | 'airalo_approved'
  | 'airalo_rejected'
  | 'stripe_refunded'
  | 'cancelled'

export type CustomerRefundRequest = {
  status: CustomerRefundRequestStatus
  requested_at: string
  airalo_approved_at: string | null
  stripe_refunded_at: string | null
  updated_at: string
}

export type OrderPlanSummary = {
  id: number
  name: string
  data_label: string | null
  validity_days: number
  plan_type: 'local' | 'regional' | 'global'
  flag_url: string | null
  region_name: string | null
}

export type OrderTimelineStep = {
  id: string
  key: string
  label: string
  timestamp: string
  status: 'completed' | 'failed'
  description?: string | null
}

export type LinkedEsimSummary = {
  id: number
  iccid: string | null
  lifecycle_state:
    | 'created'
    | 'assigned'
    | 'activated'
    | 'suspended'
    | 'expired'
    | 'deactivated'
  activated_at: string | null
  expires_at: string | null
  created_at: string
}

export type EsimProvisioningStatus =
  'queued' | 'processing' | 'success' | 'failed' | 'dead'

export type Order = {
  id: number
  user_id: number
  plan_id: number
  cart_id: number | null
  idempotency_key: string
  order_type: 'new' | 'renewal' | 'topup'
  status: OrderStatus
  amount: string
  currency: string
  payment_gateway: string
  payment_ref: string | null
  stripe_charge_id: string | null
  stripe_receipt_url: string | null
  payment_status: PaymentStatus
  stripe_checkout_session_id: string | null
  checkout_expires_at: string | null
  billing_snapshot: Record<string, unknown> | null
  plan?: OrderPlanSummary | null
  refund_request?: CustomerRefundRequest | null
  esim_status: EsimProvisioningStatus | null
  created_at: string
  updated_at: string
}

export type OrderDetail = Order & {
  timeline: OrderTimelineStep[]
  linked_esim: LinkedEsimSummary | null
}

export type OrdersQuery = {
  status?: OrderStatus
  page?: number
  limit?: number
}

export type OrderStatusCounts = {
  all: number
  pending: number
  confirmed: number
  failed: number
  refunded: number
  cancelled: number
}

export type OrdersListMeta = {
  page: number
  limit: number
  total: number
  counts: OrderStatusCounts
}

export type CreateOrderRequest = {
  cart_id: number
  idempotency_key: string
  promo_code?: string | null
  contact?: {
    email: string
    first_name: string
    last_name: string
    phone?: string | null
    billing?: {
      country: string
      address_line1: string
      postal_code: string
      city: string
      state?: string | null
    }
  }
}

export type OrderPaymentSession = {
  order: Order
  client_secret: string | null
}

export type OrderStatusDetails = OrderPaymentSession & {
  can_retry_payment: boolean
}
