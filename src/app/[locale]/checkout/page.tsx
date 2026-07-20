'use client'

import CheckoutCartFlow from '@/components/checkout/CheckoutCartFlow'
import CheckoutResumeOrderFlow from '@/components/checkout/CheckoutResumeOrderFlow'
import { parseCheckoutResumeOrderId } from '@/app/lib/checkout-order-path'
import { useSearchParams } from 'next/navigation'

export default function CheckoutPage() {
  const searchParams = useSearchParams()
  const resumeOrderId = parseCheckoutResumeOrderId(searchParams.get('orderId'))

  if (resumeOrderId !== null) {
    return <CheckoutResumeOrderFlow orderId={resumeOrderId} />
  }

  return <CheckoutCartFlow />
}
