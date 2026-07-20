'use client'

import checkCompatibilityIcon from '@/assets/icons/check-compatibility.svg'
import dataAllowanceIcon from '@/assets/icons/data-allowance-icon.svg'
import hotspotIcon from '@/assets/icons/hotspot.svg'
import lightningIcon from '@/assets/icons/lightning.svg'
import UnlimitedDataIcon from '@/assets/icons/Unlimited-Data-Icon.svg'
import destinationsHero from '@/assets/images/destination-hero-image.png'
import mastercard from '@/assets/images/mastercard.png'
import visa from '@/assets/images/visa.png'
import { STRIPE_CHECKOUT_CARD_BRANDS } from '@/config/stripeCheckoutPaymentDisplay'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useState, useTransition } from 'react'
import { useLocale, useTranslations } from 'next-intl'

import {
  useActiveDestinationCountry,
  usePlansData,
  type PlanApiItem,
} from '@/components/destinations/DestinationsDataProvider'
import { useDestinationPageCountry } from '@/hooks/useDestinationPageCountry'
import { usePathname, useRouter } from '@/i18n/routing'
import {
  DESTINATION_ESIM_DISPLAY_CURRENCY_CODE,
  formatDestinationEsimMoneyAmount,
  getDestinationEsimCurrencyCode,
  pricingForCountryCode,
} from '@/utils/destinationEsimUnitPrice'
import {
  DESTINATION_DAYS_PARAM,
  parseDestinationDaysParam,
} from '@/utils/destinationCountry'
import { resolveDestinationPlansQuery } from '@/utils/destinationPlansQuery'
import {
  parseDestinationDataMode,
  type DestinationDataMode,
} from '@/utils/destinationDataMode'
import DestinationDataModeTabs from './DestinationDataModeTabs'
import DestinationCoverageModal from './DestinationCoverageModal'
import DestinationCompatibilityModal from './DestinationCompatibilityModal'
import DestinationPlanDetailsModal from './DestinationPlanDetailsModal'
import EsimPricingCalculatorWithUrl from './EsimPricingCalculatorWithUrl'
// import TrustpilotRatingBadge from '@/components/trustpilot/TrustpilotRatingBadge'
import type { CalculatorTotalSummary } from './EsimPricingCalculator'

type PlanOption = {
  validityDays: number
  unitPrice: number
  currency: string
}

const DAY_IN_MS = 1000 * 60 * 60 * 24

function trimParam(value: string | null): string {
  return value?.trim() ?? ''
}

function humanizeQueryLocation(value: string): string {
  const cleaned = value.replaceAll(/[-_]+/g, ' ').trim()
  if (!cleaned) return ''
  return cleaned.replaceAll(/\b\w/g, c => c.toUpperCase())
}

function countryNameFromCode(code: string): string {
  const normalized = code.toUpperCase() === 'UK' ? 'GB' : code.toUpperCase()
  return normalized
}

function countryLabelForLocale(iso: string, locale: string): string {
  const normalized = iso.toUpperCase() === 'UK' ? 'GB' : iso.toUpperCase()
  if (!/^[A-Z]{2}$/i.test(normalized)) return normalized
  try {
    return (
      new Intl.DisplayNames([locale], { type: 'region' }).of(normalized) ??
      countryNameFromCode(normalized)
    )
  } catch {
    return countryNameFromCode(normalized)
  }
}

function parseTripDays(
  start: string | null,
  end: string | null
): number | null {
  if (!start || !end) return null
  const startDate = new Date(start)
  const endDate = new Date(end)
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()))
    return null
  const diff =
    Math.floor((endDate.getTime() - startDate.getTime()) / DAY_IN_MS) + 1
  return diff > 0 ? diff : null
}

function parsePlanPrice(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const n = Number.parseFloat(value.trim())
    return Number.isFinite(n) ? n : Number.NaN
  }
  return Number.NaN
}

function mapPlanOptions(rows: readonly PlanApiItem[]): PlanOption[] {
  const byDays = new Map<number, PlanOption>()

  for (const row of rows) {
    const validityDays =
      typeof row.validity_days === 'number' ? Math.trunc(row.validity_days) : 0
    if (validityDays <= 0) continue

    const parsedPrice =
      typeof row.price === 'number'
        ? row.price
        : typeof row.price === 'string'
          ? Number.parseFloat(row.price)
          : Number.NaN
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) continue

    const currency =
      typeof row.currency === 'string' && row.currency.trim().length > 0
        ? row.currency.trim().toUpperCase()
        : DESTINATION_ESIM_DISPLAY_CURRENCY_CODE

    const current = byDays.get(validityDays)
    if (!current || parsedPrice < current.unitPrice) {
      byDays.set(validityDays, {
        validityDays,
        unitPrice: parsedPrice,
        currency,
      })
    }
  }

  return [...byDays.values()].sort((a, b) => a.validityDays - b.validityDays)
}

function DestinationHeroContent() {
  const t = useTranslations('DestinationHero')
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const [, startTransition] = useTransition()
  const {
    countryCode: urlCountryCode,
    esimCount,
    tripDays,
    regionNameFromRoute,
  } = useDestinationPageCountry()
  const { countryCode } = useActiveDestinationCountry(urlCountryCode)
  const searchParams = useSearchParams()
  const dataModeFromUrl = useMemo(
    () => parseDestinationDataMode(searchParams.get('data')),
    [searchParams]
  )
  const [optimisticDataMode, setOptimisticDataMode] =
    useState<DestinationDataMode | null>(null)
  useEffect(() => {
    if (optimisticDataMode !== null && optimisticDataMode === dataModeFromUrl) {
      setOptimisticDataMode(null)
    }
  }, [dataModeFromUrl, optimisticDataMode])
  const effectiveHeroDataMode = optimisticDataMode ?? dataModeFromUrl

  const plansQuery = useMemo(
    () =>
      resolveDestinationPlansQuery(searchParams, countryCode, {
        countryCodeFromRoute: regionNameFromRoute ? null : countryCode,
        regionFromRoute: regionNameFromRoute,
        daysFromRoute: tripDays,
      }),
    [searchParams, countryCode, tripDays, regionNameFromRoute]
  )
  const { plans } = usePlansData(plansQuery, effectiveHeroDataMode)
  const { plans: unlimitedMatrixPlans, isLoading: unlimitedLoading } =
    usePlansData(plansQuery, 'unlimited', {
      unlimitedMatrix: true,
      enabled: true,
    })
  const { plans: standardMatrixPlans, isLoading: standardLoading } =
    usePlansData(plansQuery, 'standard', {
      unlimitedMatrix: true,
      enabled: true,
    })

  const availableModes = useMemo(() => {
    const modes: DestinationDataMode[] = []
    if (standardMatrixPlans.length > 0 || standardLoading)
      modes.push('standard')
    if (unlimitedMatrixPlans.length > 0 || unlimitedLoading)
      modes.push('unlimited')
    return modes
  }, [
    standardMatrixPlans.length,
    standardLoading,
    unlimitedMatrixPlans.length,
    unlimitedLoading,
  ])

  useEffect(() => {
    if (
      !unlimitedLoading &&
      !standardLoading &&
      effectiveHeroDataMode === 'unlimited' &&
      unlimitedMatrixPlans.length === 0 &&
      standardMatrixPlans.length > 0
    ) {
      handleDataModeChange('standard')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    unlimitedLoading,
    standardLoading,
    effectiveHeroDataMode,
    unlimitedMatrixPlans.length,
    standardMatrixPlans.length,
  ])

  const [calculatorTotal, setCalculatorTotal] =
    useState<CalculatorTotalSummary | null>(null)
  const [selectedPlanIdFromDropdown, setSelectedPlanIdFromDropdown] = useState<
    number | null
  >(null)
  const [selectedPlanRowFromCalculator, setSelectedPlanRowFromCalculator] =
    useState<PlanApiItem | null>(null)
  const [modalPlanId, setModalPlanId] = useState<number | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [coverageOpen, setCoverageOpen] = useState(false)
  const [compatibilityOpen, setCompatibilityOpen] = useState(false)
  const countryDisplayName = useMemo(() => {
    const fromRegion =
      regionNameFromRoute?.trim() || trimParam(searchParams.get('region'))
    if (fromRegion) return humanizeQueryLocation(fromRegion)

    const fromDestination = trimParam(searchParams.get('destination'))
    if (fromDestination) return humanizeQueryLocation(fromDestination)

    return countryLabelForLocale(countryCode, locale)
  }, [countryCode, locale, searchParams, regionNameFromRoute])
  const countryLabel = { countryName: countryDisplayName }

  const requestedDays = useMemo(
    () => parseTripDays(searchParams.get('start'), searchParams.get('end')),
    [searchParams]
  )
  const daysFromQuery = useMemo(
    () => parseDestinationDaysParam(searchParams.get(DESTINATION_DAYS_PARAM)),
    [searchParams]
  )
  const effectiveRequestedDays = useMemo(() => {
    return (
      requestedDays ??
      (typeof tripDays === 'number' ? tripDays : null) ??
      daysFromQuery
    )
  }, [requestedDays, tripDays, daysFromQuery])

  const planOptions = useMemo(() => mapPlanOptions(plans), [plans])
  const comparisonDays = useMemo(() => {
    const fromCalc =
      typeof selectedPlanRowFromCalculator?.validity_days === 'number'
        ? Math.trunc(selectedPlanRowFromCalculator.validity_days)
        : null
    if (fromCalc !== null && fromCalc > 0) return fromCalc
    return effectiveRequestedDays
  }, [selectedPlanRowFromCalculator, effectiveRequestedDays])

  const unlimitedComparisonRow = useMemo(() => {
    if (effectiveHeroDataMode !== 'standard' || comparisonDays === null)
      return null
    const rows = unlimitedMatrixPlans.filter(
      p => Math.trunc(Number(p.validity_days ?? 0)) === comparisonDays
    )
    if (rows.length === 0) return null
    let best = rows[0]
    let bestPrice = parsePlanPrice(best.price)
    for (let i = 1; i < rows.length; i += 1) {
      const row = rows[i]
      const p = parsePlanPrice(row.price)
      if (
        Number.isFinite(p) &&
        (!Number.isFinite(bestPrice) || p < bestPrice)
      ) {
        best = row
        bestPrice = p
      }
    }
    return Number.isFinite(bestPrice) ? best : null
  }, [effectiveHeroDataMode, comparisonDays, unlimitedMatrixPlans])

  const unlimitedComparisonLabel = useMemo(() => {
    if (!unlimitedComparisonRow) return null
    const price = parsePlanPrice(unlimitedComparisonRow.price)
    if (!Number.isFinite(price) || price < 0) return null
    const cur =
      typeof unlimitedComparisonRow.currency === 'string' &&
      unlimitedComparisonRow.currency.trim().length > 0
        ? unlimitedComparisonRow.currency.trim().toUpperCase()
        : DESTINATION_ESIM_DISPLAY_CURRENCY_CODE
    return formatDestinationEsimMoneyAmount(price, cur)
  }, [unlimitedComparisonRow])

  const selectedPlan = useMemo(() => {
    if (
      selectedPlanRowFromCalculator &&
      typeof selectedPlanRowFromCalculator.id === 'number'
    ) {
      const match = plans.find(p => p.id === selectedPlanRowFromCalculator.id)
      if (match) return match
    }
    if (
      effectiveHeroDataMode === 'standard' &&
      effectiveRequestedDays !== null
    ) {
      const tierRows = plans.filter(
        p => Math.trunc(Number(p.validity_days ?? 0)) === effectiveRequestedDays
      )
      if (tierRows.length > 0) {
        return tierRows.reduce((a, b) => {
          const pa = parsePlanPrice(a.price)
          const pb = parsePlanPrice(b.price)
          if (!Number.isFinite(pa)) return b
          if (!Number.isFinite(pb)) return a
          return pa <= pb ? a : b
        })
      }
    }
    if (effectiveRequestedDays !== null) {
      const byDays = plans.find(
        plan => plan.validity_days === effectiveRequestedDays
      )
      if (byDays) return byDays
    }
    return plans[0] ?? null
  }, [
    plans,
    effectiveRequestedDays,
    effectiveHeroDataMode,
    selectedPlanRowFromCalculator,
  ])

  const selectedPlanForModals = useMemo(() => {
    const candidateId =
      typeof modalPlanId === 'number'
        ? modalPlanId
        : typeof selectedPlanIdFromDropdown === 'number'
          ? selectedPlanIdFromDropdown
          : null
    if (candidateId !== null) {
      const found = plans.find(p => p.id === candidateId)
      if (found) return found
      if (selectedPlan) return selectedPlan
      if (
        typeof selectedPlanRowFromCalculator?.id === 'number' &&
        selectedPlanRowFromCalculator.id === candidateId
      ) {
        return selectedPlanRowFromCalculator
      }
      // Fallback: ensure modals can still fetch by id even if the current
      // `plans` slice doesn't include this plan (timing / filtering / cache).
      return { id: candidateId } as const
    }
    return selectedPlan
  }, [
    modalPlanId,
    plans,
    selectedPlan,
    selectedPlanIdFromDropdown,
    selectedPlanRowFromCalculator,
  ])

  const heroPricingTotal = useMemo(() => {
    const planByDays =
      effectiveRequestedDays !== null
        ? planOptions.find(plan => plan.validityDays === effectiveRequestedDays)
        : undefined
    const fallbackPlan = planOptions[0]
    const resolvedPlan = planByDays ?? fallbackPlan

    const unit =
      resolvedPlan?.unitPrice ?? pricingForCountryCode(countryCode).price
    const currencyCode =
      resolvedPlan?.currency ?? getDestinationEsimCurrencyCode()
    const total = unit * esimCount

    return {
      formattedTotal: formatDestinationEsimMoneyAmount(total, currencyCode),
      currencyCode,
    }
  }, [countryCode, esimCount, planOptions, effectiveRequestedDays])
  const displayedTotal = calculatorTotal ?? heroPricingTotal

  const heroFeatures = useMemo(() => {
    if (effectiveHeroDataMode === 'unlimited') {
      return [
        {
          key: 'u1',
          src: UnlimitedDataIcon,
          iconAlt: t('featureUnlimited1IconAlt'),
          text: t('featureUnlimited1'),
        },
        {
          key: 'u2',
          src: lightningIcon,
          iconAlt: t('featureUnlimited2IconAlt'),
          text: t('featureUnlimited2'),
        },
        {
          key: 'u3',
          src: hotspotIcon,
          iconAlt: t('featureUnlimited3IconAlt'),
          text: t('featureUnlimited3'),
        },
      ] as const
    }
    return [
      {
        key: 's1',
        src: dataAllowanceIcon,
        iconAlt: t('featureStandard1IconAlt'),
        text: t('featureStandard1'),
      },
      {
        key: 's2',
        src: lightningIcon,
        iconAlt: t('featureUnlimited2IconAlt'),
        text: t('featureStandard2'),
      },
      {
        key: 's3',
        src: hotspotIcon,
        iconAlt: t('featureUnlimited3IconAlt'),
        text: t('featureStandard3'),
      },
    ] as const
  }, [effectiveHeroDataMode, t])

  const handleDataModeChange = (next: DestinationDataMode) => {
    if (next === effectiveHeroDataMode) return
    setOptimisticDataMode(next)
    startTransition(() => {
      const nextQs = new URLSearchParams(searchParams.toString())
      if (next === 'unlimited') {
        nextQs.delete('data')
      } else {
        nextQs.set('data', 'standard')
      }
      const qs = nextQs.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    })
  }

  return (
    <section className='w-full pt-[0px] pb-[40px] md:pt-[0px] md:pb-[50px] lg:pt-[0px] lg:pb-[80px] '>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mb-6 flex justify-center md:mb-8 lg:mb-10'>
          <div className='w-full max-w-[420px]'>
            <DestinationDataModeTabs
              value={effectiveHeroDataMode}
              onChange={handleDataModeChange}
              standardLabel={t('tabStandard')}
              unlimitedLabel={t('tabUnlimited')}
              ariaLabel={t('dataModeAria')}
              availableModes={availableModes}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 lg:gap-7.5'>
          <div className='md:col-span-6 lg:col-span-4'>
            <div className='shrink-0 overflow-hidden [clip-path:polygon(0%_0%,76%_0%,100%_16%,100%_100%,0%_100%)] rounded-[30px]'>
              <Image
                src={destinationsHero}
                alt={t('heroImageAlt', countryLabel)}
                width={245}
                height={520}
                className='h-full w-full object-cover'
                priority
              />
            </div>
          </div>
          <div className='md:col-span-6 lg:col-span-4'>
            <div className='flex flex-col border border-[#DEDEDE] rounded-[12px] md:rounded-[20px] p-[15px] md:p-[20px] lg:p-[30px] h-full'>
              <h1 className='font-normal text-[22px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-black'>
                {t('heroTitle', countryLabel)}
              </h1>

              {/* <TrustpilotRatingBadge className='mt-4 md:mt-2 lg:mt-4' /> */}

              {effectiveHeroDataMode === 'standard' &&
                (unlimitedComparisonLabel ? (
                  <p className='mt-2 font-normal text-[13px] md:text-[14px] leading-[1.35] tracking-normal text-[#5B5D63]'>
                    {t('comparisonUnlimited', {
                      price: unlimitedComparisonLabel,
                    })}
                  </p>
                ) : comparisonDays !== null ? (
                  <p className='mt-2 font-normal text-[13px] md:text-[14px] leading-[1.35] tracking-normal text-[#5B5D63]'>
                    {t('comparisonUnavailable')}
                  </p>
                ) : null)}

              <div className='mt-3 flex items-end gap-1 w-max bg-[#E7F5FA] py-[12px] px-[16px] rounded-[10px]'>
                <span className='font-normal text-[24px]  md:text-[28px] lg:text-[36px] leading-[100%] tracking-[-0.04em] text-[#2C2D30]'>
                  {displayedTotal.formattedTotal}
                </span>
                <span className='font-semibold text-[15px] md:text-[15px] leading-[1.2] tracking-[-0.04em] text-[#2C2D30]'>
                  {displayedTotal.currencyCode}
                </span>
              </div>

              <div className='mt-3 md:mt-4 lg:mt-6 grid grid-cols-2 gap-2'>
                <button
                  type='button'
                  onClick={() => {
                    const planId =
                      selectedPlanIdFromDropdown ?? selectedPlan?.id ?? null
                    setModalPlanId(planId)
                    setDetailsOpen(true)
                  }}
                  className='bg-[#00B093] hover:bg-[#008a74] text-white text-center font-semibold text-[15px] leading-[1.2] tracking-normal rounded-[10px] py-[12px] px-[16px] transition-colors'
                >
                  eSIM Details
                </button>
                <button
                  type='button'
                  onClick={() => {
                    const planId =
                      selectedPlanIdFromDropdown ?? selectedPlan?.id ?? null
                    setModalPlanId(planId)
                    setCoverageOpen(true)
                  }}
                  className='text-[#9A9A9A] hover:text-[#2C2D30] hover:bg-gray-50 font-semibold text-[15px] leading-[1.2] tracking-normal border border-[#D3D3D3] rounded-[10px] py-[12px] px-[16px] transition-all'
                >
                  Coverage
                </button>
              </div>

              <div
                key={effectiveHeroDataMode}
                className='mt-4 md:mt-6 lg:mt-8 space-y-3 lg:mb-5'
              >
                {heroFeatures.map(item => (
                  <div key={item.key} className='flex items-center gap-2'>
                    <Image
                      src={item.src}
                      alt={item.iconAlt}
                      width={22}
                      height={22}
                    />
                    <div>
                      <p className='font-normal text-[15px] leading-[1.2] tracking-normal text-[#5B5D63]'>
                        {item.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type='button'
                onClick={() => setCompatibilityOpen(true)}
                className='mt-[15px] md:mt-auto flex bg-white hover:bg-gray-50 font-normal text-[15px] leading-[1.2] tracking-normal text-[#696969] w-full max-w-[217px] py-[10px] px-[15px] rounded-[10px] border border-[#BEBEBE]  items-center gap-[10px] transition-colors'
              >
                <Image
                  src={checkCompatibilityIcon}
                  alt='Check compatibility icon'
                  width={28}
                  height={28}
                />
                Check compatibility
              </button>
            </div>
          </div>
          <div className='md:col-span-6 lg:col-span-4'>
            <div className='w-full flex flex-col border border-[#BBCFD7] bg-[#EEFAFF] p-[15px] md:p-[20px] lg:p-[30px] rounded-[12px] lg:rounded-[20px] h-full'>
              <EsimPricingCalculatorWithUrl
                onTotalChange={setCalculatorTotal}
                onSelectedPlanIdChange={setSelectedPlanIdFromDropdown}
                onSelectedPlanChange={setSelectedPlanRowFromCalculator}
              />
            </div>
          </div>
          <div className='md:col-span-12 w-full flex justify-end '>
            <div className='flex flex-col  justify-end '>
              <div className='flex gap-2 items-center justify-end mt-2'>
                <InfoOutlinedIcon
                  className='shrink-0'
                  sx={{ fontSize: 18, color: '#696969' }}
                  aria-hidden='true'
                />
                <p className='mt-0.5 font-normal text-[15px] leading-[1.2] tracking-normal text-[#2C2D30]'>
                  Install your eSIM before or during your trip. Your plan will
                  begin once you arrive at your destination and turn on your
                  eSIM.
                </p>
              </div>

              <div className='flex items-center gap-4 bg-[#F6F6F6] justify-center rounded-[10px] px-[20px] py-[11px] md:w-max mx-auto mt-[23px] flex-wrap'>
                <span className='font-normal text-[14px] leading-none tracking-normal text-[#2C2D30]'>
                  Secure Payment
                </span>
                {STRIPE_CHECKOUT_CARD_BRANDS.map(brand => {
                  if (brand === 'Visa') {
                    return (
                      <Image
                        key={brand}
                        src={visa}
                        alt='Visa'
                        width={48}
                        height={16}
                        className='h-auto w-auto'
                      />
                    )
                  }
                  if (brand === 'Mastercard') {
                    return (
                      <Image
                        key={brand}
                        src={mastercard}
                        alt='Mastercard'
                        width={29}
                        height={18}
                        className='h-auto w-auto'
                      />
                    )
                  }
                  return (
                    <span
                      key={brand}
                      className='inline-flex items-center rounded border border-[#D1D5DB] bg-white px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#2C2D30]'
                    >
                      {brand}
                    </span>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      <DestinationPlanDetailsModal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        plan={selectedPlanForModals}
      />
      <DestinationCoverageModal
        open={coverageOpen}
        onClose={() => setCoverageOpen(false)}
        plan={selectedPlanForModals}
      />
      <DestinationCompatibilityModal
        open={compatibilityOpen}
        onClose={() => setCompatibilityOpen(false)}
      />
    </section>
  )
}

function DestinationHeroFallback() {
  return (
    <section
      className='w-full pt-[30px] pb-[40px] md:pt-[40px] md:pb-[50px] lg:pt-[72px] lg:pb-[80px]'
      aria-hidden
    >
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='min-h-[320px] rounded-[20px] bg-[#f3f4f6] md:min-h-[420px]' />
      </div>
    </section>
  )
}

export default function DestinationHero() {
  return (
    <Suspense fallback={<DestinationHeroFallback />}>
      <DestinationHeroContent />
    </Suspense>
  )
}
