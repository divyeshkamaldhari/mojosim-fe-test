'use client'

import React, { useMemo, useState } from 'react'
import Image from 'next/image'
import checkIcon from '@/assets/icons/check-icon.svg'
import { Link } from '@/i18n/routing'
import { useTranslations } from 'next-intl'
import { usePlanPackageDetailBullets } from '@/hooks/useGlobalPlansCatalog'
import type { PlanApiItem } from '@/components/destinations/DestinationsDataProvider'
import type { GlobalPlanTierOffer } from '@/utils/global-plan-pricing'
import type { DestinationDataMode } from '@/utils/destinationDataMode'
import {
  getDestinationHeroFeatureTexts,
  getGlobalPlanCardSubtitle,
  getStaticGlobalPlanBullets,
  getStaticGlobalPlanSubtitle,
  splitFeatureColumns,
} from '@/utils/plan-package-details'
import {
  buildGlobalPlanDestinationHref,
  formatMonthlyStartingPrice,
  parsePlanCurrency,
  parsePlanPrice,
} from '@/utils/global-plan-pricing'

type GlobalPlanCardProps = Readonly<{
  title: string
  dataMode: DestinationDataMode
  bgClass: string
  toggleCheckedColor: string
  ctaClass: string
  offer: GlobalPlanTierOffer
  isUnavailable?: boolean
}>

const UNAVAILABLE_LABEL = 'Currently not available'
const UNAVAILABLE_GREY = '#9CA3AF'

export default function GlobalPlanCard({
  title,
  dataMode,
  bgClass,
  toggleCheckedColor,
  ctaClass,
  offer,
  isUnavailable = false,
}: GlobalPlanCardProps) {
  const t = useTranslations('DestinationHero')
  const [isYearly, setIsYearly] = useState(false)

  const monthly = offer.monthly
  const isStatic = isUnavailable || monthly === null

  const fallbackBullets = useMemo(
    () => getDestinationHeroFeatureTexts(dataMode, t),
    [dataMode, t]
  )

  const selectedPlan: PlanApiItem | null =
    monthly === null
      ? null
      : isYearly && offer.yearly !== null
        ? offer.yearly
        : monthly

  const planId =
    selectedPlan !== null && typeof selectedPlan.id === 'number'
      ? selectedPlan.id
      : null

  const { bullets: dynamicBullets } = usePlanPackageDetailBullets(
    isStatic ? null : planId,
    fallbackBullets
  )

  const featureBullets = isStatic
    ? getStaticGlobalPlanBullets()
    : dynamicBullets

  const { left: featuresLeft, right: featuresRight } = useMemo(
    () => splitFeatureColumns(featureBullets),
    [featureBullets]
  )

  if (!isStatic && (monthly === null || selectedPlan === null)) {
    return null
  }

  const currency =
    selectedPlan !== null ? parsePlanCurrency(selectedPlan.currency) : 'USD'
  const monthlyPrice = monthly !== null ? parsePlanPrice(monthly.price) : null
  const yearlyPrice =
    offer.yearly !== null ? parsePlanPrice(offer.yearly.price) : null

  const isYearlyBilling = !isStatic && isYearly && yearlyPrice !== null
  const displayPrice: number | null = isYearlyBilling
    ? yearlyPrice
    : monthlyPrice
  const billingPeriodLabel = isYearlyBilling ? 'year' : 'month'
  const billingSubtext = isYearlyBilling ? 'Billed yearly' : 'Billed monthly'

  const priceLabel =
    displayPrice !== null
      ? formatMonthlyStartingPrice(displayPrice, currency)
      : null

  const showYearlyToggle = isStatic || offer.yearly !== null

  const subtitle = isStatic
    ? getStaticGlobalPlanSubtitle(dataMode)
    : getGlobalPlanCardSubtitle(selectedPlan as PlanApiItem, dataMode)

  const checkIconElement = (
    <Image
      src={checkIcon}
      alt='check'
      width={20}
      height={20}
      className={`object-contain ${isStatic ? 'grayscale' : ''}`}
      style={isStatic ? { opacity: 0.85 } : undefined}
    />
  )

  return (
    <div
      className={`${bgClass} rounded-[12px] lg:rounded-[20px] py-[36px] px-[20px] sm:py-[44px] sm:px-[30px] md:py-[52px] md:px-[40px] lg:py-[58px] lg:px-[50px] relative flex flex-col h-full`}
      aria-disabled={isStatic || undefined}
    >
      <div className='mb-5.5'>
        <h3 className='font-normal text-[24px] sm:text-[28px] md:text-[30px] lg:text-[34px] leading-none tracking-[-0.02em] text-black mb-[10px]'>
          {title}
        </h3>
        {subtitle.length > 0 ? (
          <p className='font-normal text-[16px] leading-none tracking-normal text-[#2C2D30]'>
            {subtitle}
          </p>
        ) : null}
      </div>

      <div className='grid md:grid-cols-2 gap-y-2 gap-x-2 mb-4 md:mb-6 lg:mb-8.5'>
        <div className='flex flex-col gap-2'>
          {featuresLeft.map(feature => (
            <div key={feature} className='flex items-center gap-3'>
              {checkIconElement}
              <span className='font-normal text-[15px] leading-[1.35] tracking-[-0.02em] text-black'>
                {feature}
              </span>
            </div>
          ))}
        </div>
        {featuresRight.length > 0 ? (
          <div className='flex flex-col gap-2'>
            {featuresRight.map(feature => (
              <div key={feature} className='flex items-center gap-3'>
                {checkIconElement}
                <span className='font-normal text-[15px] leading-[1.35] tracking-[-0.02em] text-black'>
                  {feature}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className=''>
        {showYearlyToggle ? (
          <div className='flex items-center gap-3 mb-4 md:mb-6 lg:mb-8.5'>
            {isStatic ? (
              <div className='flex items-center'>
                <div className='relative inline-flex h-6 w-11 shrink-0 rounded-full bg-[#D1D5DB] after:absolute after:left-[2px] after:top-0.5 after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:content-[""]' />
                <span className='ml-3 font-normal text-[16px] leading-none tracking-normal'>
                  Yearly plan
                </span>
              </div>
            ) : (
              <label
                className='relative inline-flex items-center cursor-pointer'
                aria-label='Toggle yearly plan'
              >
                <input
                  type='checkbox'
                  className='sr-only peer'
                  checked={isYearly}
                  onChange={() => setIsYearly(!isYearly)}
                />
                <div
                  className={`w-11 h-6 bg-[#D1D5DB] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${toggleCheckedColor}`}
                ></div>
                <span className='ml-3 font-normal text-[16px] leading-none tracking-normal'>
                  Yearly plan
                </span>
              </label>
            )}
          </div>
        ) : null}

        <div className='mb-5.5'>
          {isStatic ? (
            <div className='flex items-baseline gap-1'>
              <span className='font-semibold text-[22px] leading-none tracking-normal text-[#2C2D30]'>
                —/
              </span>
              <span className='font-normal text-[15px] leading-none tracking-normal text-[#2C2D30]'>
                month
              </span>
            </div>
          ) : priceLabel !== null ? (
            <div className='flex items-baseline gap-1'>
              <span className='font-semibold text-[22px] leading-none tracking-normal text-[#2C2D30]'>
                {priceLabel}/
              </span>
              <span className='font-normal text-[15px] leading-none tracking-normal text-[#2C2D30]'>
                {billingPeriodLabel}
              </span>
            </div>
          ) : null}
          {isStatic ? null : (
            <p className='font-normal text-[15px] leading-none tracking-normal text-[#6E7076] mt-[5px]'>
              {billingSubtext}
            </p>
          )}
        </div>

        {isStatic ? (
          <button
            type='button'
            disabled
            className='flex w-full items-center justify-center text-white font-semibold text-[15px] leading-none tracking-normal rounded-[10px] py-[20px] px-[15px] text-center cursor-not-allowed'
            style={{ backgroundColor: UNAVAILABLE_GREY }}
          >
            {UNAVAILABLE_LABEL}
          </button>
        ) : (
          <Link
            href={buildGlobalPlanDestinationHref(selectedPlan as PlanApiItem)}
            className={`flex w-full items-center justify-center text-white font-semibold text-[15px] leading-none tracking-normal rounded-[10px] py-[20px] px-[15px] transition-colors text-center no-underline ${ctaClass}`}
          >
            Plan details
          </Link>
        )}
      </div>
    </div>
  )
}
