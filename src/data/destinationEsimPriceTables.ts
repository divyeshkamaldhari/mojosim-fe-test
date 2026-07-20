import {
  DESTINATION_ESIM_DISPLAY_CURRENCY_CODE,
  DESTINATION_ESIM_DISPLAY_CURRENCY_SYMBOL,
  pricingForCountryCode,
} from '@/utils/destinationEsimUnitPrice'

/**
 * One row in the destination eSIM price table (matches a typical API item).
 */
export type EsimPriceTableRowData = Readonly<{
  days: number
  /** Major units in {@link DestinationEsimPriceTableData.currencyCode}. */
  price: number
}>

/**
 * Payload shape you can map directly from an API response later.
 */
export type DestinationEsimPriceTableData = Readonly<{
  countryCode: string
  /** ISO 4217 */
  currencyCode: string
  /** e.g. $, £, ¥ — for headers / badges alongside {@link currencyCode}. */
  currencySymbol: string
  rows: readonly EsimPriceTableRowData[]
}>

/** Canonical tier lengths & US list prices in USD (source of truth until API). */
const BASE_PRICE_TABLE_US: readonly EsimPriceTableRowData[] = [
  { days: 3, price: 11.7 },
  { days: 5, price: 19.5 },
  { days: 7, price: 27.3 },
  { days: 10, price: 38.9 },
  { days: 15, price: 59.9 },
  { days: 30, price: 74.9 },
]

/** Optional full row overrides per country; amounts are always USD. */
const STATIC_PRICE_TABLE_OVERRIDES: Readonly<
  Partial<Record<string, readonly EsimPriceTableRowData[]>>
> = {}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100
}

function buildRowsForCountry(
  code: string,
  overrideRows: readonly EsimPriceTableRowData[] | undefined
): readonly EsimPriceTableRowData[] {
  if (overrideRows?.length) {
    return overrideRows.map(row => ({
      days: row.days,
      price: roundMoney(row.price),
    }))
  }

  const usUnit = pricingForCountryCode('US').price
  const localUnit = pricingForCountryCode(code).price
  const scale = usUnit > 0 ? localUnit / usUnit : 1

  return BASE_PRICE_TABLE_US.map(row => ({
    days: row.days,
    price: roundMoney(row.price * scale),
  }))
}

/**
 * Synchronous resolver — replace internals with cached API data when available.
 */
export function getStaticDestinationEsimPriceTable(
  countryCode: string
): DestinationEsimPriceTableData {
  const code =
    countryCode.toUpperCase() === 'UK' ? 'GB' : countryCode.toUpperCase()
  const override = STATIC_PRICE_TABLE_OVERRIDES[code]
  const rows = buildRowsForCountry(code, override)

  return {
    countryCode: code,
    currencyCode: DESTINATION_ESIM_DISPLAY_CURRENCY_CODE,
    currencySymbol: DESTINATION_ESIM_DISPLAY_CURRENCY_SYMBOL,
    rows,
  }
}

/**
 * Future: fetch from API and return the same shape.
 */
export async function fetchDestinationEsimPriceTable(
  countryCode: string
): Promise<DestinationEsimPriceTableData> {
  return getStaticDestinationEsimPriceTable(countryCode)
}
