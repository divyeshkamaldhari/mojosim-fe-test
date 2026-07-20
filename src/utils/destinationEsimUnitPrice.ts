/** All destination UI (hero, calculator, price table) shows amounts in USD with $. */
export const DESTINATION_ESIM_DISPLAY_CURRENCY_CODE = 'USD' as const
export const DESTINATION_ESIM_DISPLAY_CURRENCY_SYMBOL = '$' as const

/**
 * Reference unit price per eSIM in USD (list varies by country).
 * Calculator total = price × eSIM count; always formatted as USD.
 */
export function pricingForCountryCode(code: string): {
  price: number
  /** Always `$` for UI; amounts are USD. */
  currency: string
} {
  const c = code.toUpperCase() === 'UK' ? 'GB' : code.toUpperCase()
  switch (c) {
    case 'US':
      return { price: 3.9, currency: DESTINATION_ESIM_DISPLAY_CURRENCY_SYMBOL }
    case 'CA':
      return { price: 4.5, currency: DESTINATION_ESIM_DISPLAY_CURRENCY_SYMBOL }
    case 'JP':
      return { price: 5.2, currency: DESTINATION_ESIM_DISPLAY_CURRENCY_SYMBOL }
    case 'GB':
      return { price: 4.8, currency: DESTINATION_ESIM_DISPLAY_CURRENCY_SYMBOL }
    default:
      return { price: 3.9, currency: DESTINATION_ESIM_DISPLAY_CURRENCY_SYMBOL }
  }
}

/** ISO 4217 for destination pricing UI — always USD. */
export function getDestinationEsimCurrencyCode(_countryCode?: string): string {
  return DESTINATION_ESIM_DISPLAY_CURRENCY_CODE
}

/** Display symbol for destination pricing UI — always $. */
export function getDestinationEsimCurrencySymbol(
  _countryCode?: string
): string {
  return DESTINATION_ESIM_DISPLAY_CURRENCY_SYMBOL
}

/**
 * Hero highlight card: same unit numbers as the pricing calculator.
 * When API replaces static pricing, swap the implementation behind {@link pricingForCountryCode}.
 */
export function formatDestinationHeroUnitPrice(countryCode: string): {
  amountLine: string
  currencyCode: string
} {
  const { price, currency } = pricingForCountryCode(countryCode)
  const currencyCode = getDestinationEsimCurrencyCode()
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)

  return {
    amountLine: `${currency} ${formatted}`,
    currencyCode,
  }
}

const USD_FRACTION = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
} as const

/** Format a USD amount for calculator / tables / hero (destination pages). */
export function formatDestinationEsimMoneyAmount(
  amount: number,
  currencyCode: string = DESTINATION_ESIM_DISPLAY_CURRENCY_CODE
): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    ...USD_FRACTION,
  }).format(amount)
}
