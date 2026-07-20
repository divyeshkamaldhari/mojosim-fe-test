export const CHECKOUT_CONTACT_DRAFT_KEY = 'mojosim.checkout.contactDraft'

export type CheckoutContactDraft = {
  email: string
  first_name: string
  last_name: string
  country: string
  address_line1: string
  postal_code: string
  city: string
  state: string
  phone: string
}

const canUseSessionStorage = (): boolean => {
  return (
    typeof globalThis.sessionStorage !== 'undefined' &&
    globalThis.sessionStorage !== null
  )
}

export function saveCheckoutContactDraft(draft: CheckoutContactDraft): void {
  if (!canUseSessionStorage()) {
    return
  }
  globalThis.sessionStorage.setItem(
    CHECKOUT_CONTACT_DRAFT_KEY,
    JSON.stringify(draft)
  )
}

export function getCheckoutContactDraft(): CheckoutContactDraft | null {
  if (!canUseSessionStorage()) {
    return null
  }

  const raw = globalThis.sessionStorage.getItem(CHECKOUT_CONTACT_DRAFT_KEY)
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
      typeof candidate.email !== 'string' ||
      typeof candidate.first_name !== 'string' ||
      typeof candidate.last_name !== 'string'
    ) {
      return null
    }

    return {
      email: candidate.email,
      first_name: candidate.first_name,
      last_name: candidate.last_name,
      country: typeof candidate.country === 'string' ? candidate.country : '',
      address_line1:
        typeof candidate.address_line1 === 'string'
          ? candidate.address_line1
          : '',
      postal_code:
        typeof candidate.postal_code === 'string' ? candidate.postal_code : '',
      city: typeof candidate.city === 'string' ? candidate.city : '',
      state: typeof candidate.state === 'string' ? candidate.state : '',
      phone: typeof candidate.phone === 'string' ? candidate.phone : '',
    }
  } catch {
    return null
  }
}

export function clearCheckoutContactDraft(): void {
  if (!canUseSessionStorage()) {
    return
  }
  globalThis.sessionStorage.removeItem(CHECKOUT_CONTACT_DRAFT_KEY)
}
