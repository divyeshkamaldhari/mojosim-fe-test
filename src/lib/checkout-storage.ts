export const CHECKOUT_RECOVERY_STORAGE_KEY = 'mojosim.checkout.recovery'

export type CheckoutRecoveryState = {
  orderId: number
  cartId: number | null
  idempotencyKey: string
  createdAt: string
}

const canUseSessionStorage = (): boolean => {
  return (
    typeof globalThis.sessionStorage !== 'undefined' &&
    globalThis.sessionStorage !== null
  )
}

export function saveCheckoutRecoveryState(state: CheckoutRecoveryState): void {
  if (!canUseSessionStorage()) {
    return
  }
  globalThis.sessionStorage.setItem(
    CHECKOUT_RECOVERY_STORAGE_KEY,
    JSON.stringify(state)
  )
}

export function getCheckoutRecoveryState(): CheckoutRecoveryState | null {
  if (!canUseSessionStorage()) {
    return null
  }

  const raw = globalThis.sessionStorage.getItem(CHECKOUT_RECOVERY_STORAGE_KEY)
  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') {
      return null
    }

    const candidate = parsed as Record<string, unknown>
    if (
      typeof candidate.orderId !== 'number' ||
      typeof candidate.idempotencyKey !== 'string' ||
      typeof candidate.createdAt !== 'string'
    ) {
      return null
    }

    return {
      orderId: candidate.orderId,
      cartId: typeof candidate.cartId === 'number' ? candidate.cartId : null,
      idempotencyKey: candidate.idempotencyKey,
      createdAt: candidate.createdAt,
    }
  } catch {
    return null
  }
}

export function clearCheckoutRecoveryState(): void {
  if (!canUseSessionStorage()) {
    return
  }
  globalThis.sessionStorage.removeItem(CHECKOUT_RECOVERY_STORAGE_KEY)
}
