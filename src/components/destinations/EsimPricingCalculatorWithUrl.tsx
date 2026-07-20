'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

import EsimPricingCalculator, {
  type CalculatorTotalSummary,
} from '@/components/destinations/EsimPricingCalculator'
import { useDestinationPageCountry } from '@/hooks/useDestinationPageCountry'
import { type PlanApiItem } from '@/components/destinations/DestinationsDataProvider'

type EsimPricingCalculatorWithUrlProps = Readonly<{
  onTotalChange?: (summary: CalculatorTotalSummary) => void
  onSelectedPlanIdChange?: (planId: number | null) => void
  onSelectedPlanChange?: (plan: PlanApiItem | null) => void
}>

function EsimPricingCalculatorFromUrlInner({
  onTotalChange,
  onSelectedPlanIdChange,
  onSelectedPlanChange,
}: EsimPricingCalculatorWithUrlProps) {
  const searchParams = useSearchParams()
  const {
    countryCode,
    tripDays,
    regionNameFromRoute,
    countrySlug,
    packageSlug,
  } = useDestinationPageCountry()

  // Real regional products (e.g. Africa Safari) have a region label and no
  // country slug; first-segment slugs that match a local country are resolved
  // in `useDestinationPageCountry` (countryCode + countrySlug set, region null).
  const isRouteRegion = !!regionNameFromRoute && !countrySlug
  const resolvedCountryCode = countryCode ?? undefined

  return (
    <EsimPricingCalculator
      initialCountryCode={isRouteRegion ? undefined : resolvedCountryCode}
      initialDestinationQuery={searchParams.get('destination') ?? undefined}
      initialRegionQuery={
        isRouteRegion
          ? (regionNameFromRoute ?? searchParams.get('region') ?? undefined)
          : (searchParams.get('region') ?? undefined)
      }
      initialStartDate={searchParams.get('start') ?? undefined}
      initialEndDate={searchParams.get('end') ?? undefined}
      initialValidityDays={tripDays ?? undefined}
      initialPlanSlug={packageSlug ?? undefined}
      onTotalChange={onTotalChange}
      onSelectedPlanIdChange={onSelectedPlanIdChange}
      onSelectedPlanChange={onSelectedPlanChange}
    />
  )
}

export default function EsimPricingCalculatorWithUrl({
  onTotalChange,
  onSelectedPlanIdChange,
  onSelectedPlanChange,
}: EsimPricingCalculatorWithUrlProps) {
  return (
    <Suspense fallback={<div className='min-h-[320px] w-full' aria-hidden />}>
      <EsimPricingCalculatorFromUrlInner
        onTotalChange={onTotalChange}
        onSelectedPlanIdChange={onSelectedPlanIdChange}
        onSelectedPlanChange={onSelectedPlanChange}
      />
    </Suspense>
  )
}
