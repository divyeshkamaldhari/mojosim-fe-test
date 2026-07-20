import type { Order } from '@/types/order'

/** Matches backend `PENDING_ORDER_TTL_MINUTES` default (30). */
export const PENDING_ORDER_TTL_MINUTES = 30

type OrderExpiryFields = Pick<Order, 'checkout_expires_at' | 'created_at'>

function parseExpiryMs(value: string | null | undefined): number | null {
  if (!value) {
    return null
  }
  const ms = new Date(value).getTime()
  return Number.isFinite(ms) ? ms : null
}

export function getPendingOrderExpiresAt(
  order: OrderExpiryFields
): string | null {
  const candidates: number[] = []

  const checkoutMs = parseExpiryMs(order.checkout_expires_at)
  if (checkoutMs !== null) {
    candidates.push(checkoutMs)
  }

  const createdMs = parseExpiryMs(order.created_at)
  if (createdMs !== null) {
    candidates.push(createdMs + PENDING_ORDER_TTL_MINUTES * 60 * 1000)
  }

  if (candidates.length === 0) {
    return null
  }

  return new Date(Math.max(...candidates)).toISOString()
}

export function isPendingOrderExpired(order: OrderExpiryFields): boolean {
  const expiresAt = getPendingOrderExpiresAt(order)
  if (!expiresAt) {
    return false
  }
  return Date.now() >= new Date(expiresAt).getTime()
}

export function canResumePendingOrderPayment(order: Order): boolean {
  return order.status === 'pending' && !isPendingOrderExpired(order)
}
