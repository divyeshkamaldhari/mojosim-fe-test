'use client'

import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { Suspense, useMemo } from 'react'
import { DestinationFlag } from '@/components/shared/DestinationFlag'
import { isIsoCountryCode } from '@/utils/providerCountryCode'
import { useLocale, useTranslations } from 'next-intl'

import redCalendarIcon from '@/assets/icons/red-calander.svg'
import paymentIcon from '@/assets/icons/payment.svg'
import {
  useActiveDestinationCountry,
  usePlansData,
  type PlanApiItem,
} from '@/components/destinations/DestinationsDataProvider'
import { useDestinationPageCountry } from '@/hooks/useDestinationPageCountry'
import { formatDestinationEsimMoneyAmount } from '@/utils/destinationEsimUnitPrice'
import {
  formatPlanDataLabelShort,
  parseDestinationDataMode,
  type DestinationDataMode,
} from '@/utils/destinationDataMode'
import { resolveDestinationPlansQuery } from '@/utils/destinationPlansQuery'

type PriceTableRowVm = Readonly<{
  days: string
  dataTierLabel: string | null
  priceLabel: string
  rowKey: string
}>

type PriceTableViewModel = Readonly<{
  /** Normalized ISO country code from URL selection. */
  countryCode: string
  regionName: string | null
  flagUrl: string | null
  currencyCode: string
  rows: readonly PriceTableRowVm[]
}>

function normalizeCountryCode(code: string): string {
  return code.toUpperCase() === 'UK' ? 'GB' : code.toUpperCase()
}

function parsePlanDays(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.trunc(value)
  }
  if (typeof value === 'string') {
    const n = Number.parseInt(value.trim(), 10)
    return Number.isFinite(n) ? Math.trunc(n) : 0
  }
  return 0
}

function parsePlanPrice(value: unknown): number {
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number.parseFloat(value)
  return Number.NaN
}

function standardPlanCompositeKey(plan: PlanApiItem): string {
  const days = parsePlanDays(plan.validity_days)
  const mb =
    typeof plan.data_mb === 'number' && plan.data_mb > 0
      ? Math.trunc(plan.data_mb)
      : 0
  const label =
    typeof plan.data_label === 'string'
      ? plan.data_label.trim().toLowerCase()
      : ''
  const name =
    typeof plan.name === 'string' ? plan.name.trim().toLowerCase() : ''
  return `${days}|${mb}|${label}|${name}`
}

function buildPriceTableViewModel(
  urlCountryCode: string,
  plans: readonly PlanApiItem[],
  dataMode: DestinationDataMode
): PriceTableViewModel {
  const countryCode = normalizeCountryCode(urlCountryCode)
  const firstRegionName =
    typeof plans[0]?.region_name === 'string' && plans[0].region_name.trim()
      ? plans[0].region_name.trim()
      : null
  const firstFlagUrl =
    typeof plans[0]?.flag_url === 'string' && plans[0].flag_url.trim()
      ? plans[0].flag_url.trim()
      : null

  if (dataMode === 'standard') {
    type RowAgg = Readonly<{
      daysNum: number
      sortMb: number
      dataTierLabel: string
      id: number | null
      price: number
      currencyCode: string
    }>
    const rowsMap = new Map<string, RowAgg>()

    for (const plan of plans) {
      const daysNum = parsePlanDays(plan.validity_days)
      if (daysNum <= 0) continue

      const price = parsePlanPrice(plan.price)
      if (!Number.isFinite(price) || price < 0) continue

      const dataTierLabel = formatPlanDataLabelShort(plan)
      if (!dataTierLabel) continue

      const currencyCode =
        typeof plan.currency === 'string' && plan.currency.trim().length > 0
          ? plan.currency.trim().toUpperCase()
          : 'USD'

      const sortMb =
        typeof plan.data_mb === 'number' && plan.data_mb > 0
          ? Math.trunc(plan.data_mb)
          : 0
      const key = standardPlanCompositeKey(plan)
      rowsMap.set(key, {
        daysNum,
        sortMb,
        dataTierLabel:
          typeof plan.name === 'string' && plan.name.trim().length > 0
            ? plan.name.trim()
            : dataTierLabel,
        id: typeof plan.id === 'number' ? plan.id : null,
        price,
        currencyCode,
      })
    }

    const sorted = [...rowsMap.values()].sort((a, b) => {
      if (a.daysNum !== b.daysNum) return a.daysNum - b.daysNum
      return a.sortMb - b.sortMb
    })
    const rows: PriceTableRowVm[] = sorted.map(row => ({
      days: String(row.daysNum),
      dataTierLabel: row.dataTierLabel,
      priceLabel: formatDestinationEsimMoneyAmount(row.price, row.currencyCode),
      rowKey: `${countryCode}-std-${row.daysNum}-${row.sortMb}-${row.dataTierLabel}-${row.id ?? 'na'}-${row.price}-${row.currencyCode}`,
    }))

    return {
      countryCode,
      regionName: firstRegionName,
      flagUrl: firstFlagUrl,
      currencyCode: sorted[0]?.currencyCode ?? 'USD',
      rows,
    }
  }

  const rowsMap = new Map<
    number,
    {
      id: number | null
      price: number
      currencyCode: string
    }
  >()

  for (const plan of plans) {
    const days = parsePlanDays(plan.validity_days)
    if (days <= 0) continue

    const price = parsePlanPrice(plan.price)
    if (!Number.isFinite(price) || price < 0) continue

    const currencyCode =
      typeof plan.currency === 'string' && plan.currency.trim().length > 0
        ? plan.currency.trim().toUpperCase()
        : 'USD'

    const current = rowsMap.get(days)
    if (!current || price < current.price) {
      rowsMap.set(days, {
        id: typeof plan.id === 'number' ? plan.id : null,
        price,
        currencyCode,
      })
    }
  }

  const sortedRows = [...rowsMap.entries()].sort((a, b) => a[0] - b[0])
  const rows: PriceTableRowVm[] = sortedRows.map(([days, row]) => ({
    days: String(days),
    dataTierLabel: null,
    priceLabel: formatDestinationEsimMoneyAmount(row.price, row.currencyCode),
    rowKey: `${countryCode}-${days}-${row.id ?? 'na'}-${row.price}-${row.currencyCode}`,
  }))

  return {
    countryCode,
    regionName: firstRegionName,
    flagUrl: firstFlagUrl,
    currencyCode: sortedRows[0]?.[1].currencyCode ?? 'USD',
    rows,
  }
}

function trimParam(value: string | undefined | null): string {
  return typeof value === 'string' ? value.trim() : ''
}

function countryLabelForLocale(iso: string, locale: string): string {
  if (!/^[A-Z]{2}$/i.test(iso)) return iso
  try {
    return (
      new Intl.DisplayNames([locale], { type: 'region' }).of(
        iso.toUpperCase()
      ) ?? iso
    )
  } catch {
    return iso
  }
}

function EsimPricesTableContent() {
  const t = useTranslations('DestinationEsimPrices')
  const locale = useLocale()
  const searchParams = useSearchParams()
  const regionParamRaw = trimParam(searchParams.get('region'))
  const countryParamRaw = trimParam(searchParams.get('country'))
  const { countryCode: urlCountryCode, regionNameFromRoute } =
    useDestinationPageCountry()
  const isRegionMode =
    (regionNameFromRoute?.trim()?.length ?? 0) > 0 ||
    (regionParamRaw.length > 0 && countryParamRaw.length === 0)
  const { countryCode: effectiveCountryCode } =
    useActiveDestinationCountry(urlCountryCode)
  const dataMode = useMemo(
    () => parseDestinationDataMode(searchParams.get('data')),
    [searchParams]
  )
  // Omit days from this query so the matrix lists every duration tier. Passing
  // `tripDays` from /country/package-N-days duplicated the hero filter and could
  // yield zero plans from `/plans` while other sections still loaded data.
  const plansQuery = useMemo(
    () =>
      resolveDestinationPlansQuery(searchParams, effectiveCountryCode, {
        countryCodeFromRoute: regionNameFromRoute ? null : effectiveCountryCode,
        regionFromRoute: regionNameFromRoute,
      }),
    [searchParams, effectiveCountryCode, regionNameFromRoute]
  )
  const { plans, isLoading } = usePlansData(plansQuery, dataMode)

  const tableModel = useMemo(
    () => buildPriceTableViewModel(effectiveCountryCode, plans, dataMode),
    [effectiveCountryCode, plans, dataMode]
  )

  const { countryCode, regionName, flagUrl, currencyCode, rows } = tableModel
  const headerLabel = useMemo(
    () =>
      isRegionMode
        ? regionNameFromRoute?.trim() || (regionName ?? regionParamRaw)
        : countryLabelForLocale(countryCode, locale),
    [
      isRegionMode,
      regionNameFromRoute,
      regionName,
      regionParamRaw,
      countryCode,
      locale,
    ]
  )
  const headerFlagUrl = flagUrl

  return (
    <section className='w-full pb-8 md:pb-12 lg:pb-[66px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mx-auto flex  w-full max-w-[601px] flex-col'>
          <header className='text-center'>
            <h2 className='mb-[10px] flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center font-normal text-[22px] leading-[1.2] tracking-[-0.02em] text-black md:text-[24px] lg:text-[30px]'>
              <span>{t('titleLeading')}</span>
              <span
                className='inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/8 align-middle shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.06)]'
                style={{
                  width: '1.25em',
                  height: '1.25em',
                  verticalAlign: '-0.12em',
                }}
                title={headerLabel}
              >
                {headerFlagUrl || isIsoCountryCode(countryCode) ? (
                  <DestinationFlag
                    countryCode={countryCode}
                    flagUrl={headerFlagUrl}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <span className='text-[11px] font-medium text-[#6B7280]'>
                    {headerLabel.trim().slice(0, 1).toUpperCase()}
                  </span>
                )}
              </span>
              <span>{headerLabel}</span>
            </h2>
            <p className='font-normal text-[14px] md:text-[16px] leading-[1.2] tracking-[-0.02em] text-center text-[#2C2D30]'>
              {t('subtitle', { countryName: headerLabel })}
            </p>
          </header>

          <div className='mt-6 overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-white'>
            <div className='grid grid-cols-2 border-b border-[#E5E7EB] bg-white'>
              <div className='flex h-[88px] flex-col items-center justify-center gap-2 border-r border-[#E5E7EB]'>
                <Image
                  src={redCalendarIcon}
                  alt={t('daysIconAlt')}
                  width={20}
                  height={20}
                />
                <span className='font-normal text-[16px] leading-[1.2] text-black'>
                  {dataMode === 'standard'
                    ? t('daysHeaderStandard')
                    : t('daysHeader')}
                </span>
              </div>
              <div className='flex h-[88px] flex-col items-center justify-center gap-1.5 px-1 py-2'>
                <Image
                  src={paymentIcon}
                  alt={t('priceIconAlt')}
                  width={20}
                  height={20}
                />
                <span className='whitespace-normal text-center text-[14px] font-normal leading-[1.2] tracking-[-0.02em] text-black md:text-[16px]'>
                  {t('priceHeader')}{' '}
                </span>
              </div>
            </div>

            {rows.length > 0 ? (
              rows.map((row, index) => (
                <div
                  key={row.rowKey}
                  className={`grid grid-cols-2 border-b border-[#E3E6EA] last:border-b-0 ${
                    index % 2 === 0 ? 'bg-[#F5F6F8]' : 'bg-white'
                  }`}
                >
                  <div className='flex min-h-[62px] items-center justify-center border-r border-[#E3E6EA] px-2 text-center text-[14px] md:text-[16px] leading-[1.2] text-black'>
                    {row.dataTierLabel
                      ? t('dayRowStandard', {
                          days: row.days,
                          dataLabel: row.dataTierLabel,
                        })
                      : t('dayRow', { days: row.days })}
                  </div>
                  <div className='flex h-[62px] items-center justify-center px-1 text-center'>
                    <span className='inline-flex max-w-full flex-wrap items-baseline justify-center gap-x-1 font-normal text-[16px] leading-[1.2] text-black'>
                      <span className='tabular-nums'>{row.priceLabel}</span>
                      <span className='text-[10px] font-semibold leading-none text-[#6B7280]'>
                        {currencyCode}
                      </span>
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className='flex min-h-[120px] items-center justify-center px-4 py-6 text-center text-[14px] leading-[1.4] text-[#5B5D63]'>
                {isLoading
                  ? 'Loading plan prices...'
                  : `No plan pricing available for ${headerLabel} right now. Please try another destination.`}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function EsimPricesTableSection() {
  return (
    <Suspense fallback={<EsimPricesTableSectionFallback />}>
      <EsimPricesTableContent />
    </Suspense>
  )
}

function EsimPricesTableSectionFallback() {
  return (
    <section className='w-full pb-8 md:pb-12 lg:pb-16' aria-hidden>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mx-auto h-[561px] w-full max-w-[601px] bg-white/50' />
      </div>
    </section>
  )
}
