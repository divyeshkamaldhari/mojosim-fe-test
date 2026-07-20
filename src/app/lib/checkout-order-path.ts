export function checkoutResumeOrderPath(orderId: number): string {
  return `/checkout?orderId=${orderId}`
}

export function parseCheckoutResumeOrderId(
  orderIdRaw: string | null
): number | null {
  if (!orderIdRaw) {
    return null
  }
  const orderId = Number.parseInt(orderIdRaw, 10)
  if (!Number.isFinite(orderId) || orderId <= 0) {
    return null
  }
  return orderId
}
