'use client'
import React from 'react'
import Image from 'next/image'
import { Link } from '@/i18n/routing'
import {
  useGlobalPlansCatalog,
  useGlobalPlanComparisonRows,
} from '@/hooks/useGlobalPlansCatalog'
import { buildGlobalPlanDestinationHref } from '@/utils/global-plan-pricing'
import type {
  PlanComparisonCell,
  PlanComparisonRow,
  PlanComparisonRowKey,
} from '@/utils/plan-package-details'

import dataAllowanceIcon from '@/assets/icons/data-allowance-icon.svg'
import hotspotIcon from '@/assets/icons/hostpot-icon.svg'
import globeIcon from '@/assets/icons/globe-earth-icon.svg'
import paymentIcon from '@/assets/icons/payment.svg'
import checkIcon from '@/assets/icons/check-icon.svg'
import cancelIcon from '@/assets/icons/red-cancel-icon.svg'
import unlimittedIcon from '@/assets/icons/green-unlimitted-icon.svg'
import greenMeterIcon from '@/assets/icons/green-meter.svg'

const ROW_ICONS: Readonly<Record<PlanComparisonRowKey, string>> = {
  data_allowance: dataAllowanceIcon,
  validity: paymentIcon,
  activation_window: hotspotIcon,
  validity_starts: paymentIcon,
  top_up: hotspotIcon,
  ip_routing: globeIcon,
}

function ComparisonCellContent({
  cell,
}: Readonly<{ cell: PlanComparisonCell }>) {
  return (
    <div className='flex flex-col items-center'>
      {cell.showUnlimitedIcon ? (
        <Image
          src={unlimittedIcon}
          alt='Unlimited'
          width={24}
          height={24}
          className='mb-2.5'
        />
      ) : null}
      {cell.showMeterIcon ? (
        <Image
          src={greenMeterIcon}
          alt={cell.text}
          width={24}
          height={24}
          className='mb-2.5'
        />
      ) : null}
      {cell.check ? (
        <Image
          src={checkIcon}
          alt='check'
          width={20}
          height={20}
          className='mb-2.5'
        />
      ) : null}
      {cell.cancel ? (
        <Image
          src={cancelIcon}
          alt='cancel'
          width={20}
          height={20}
          className='mb-2.5'
        />
      ) : null}
      <span className='font-normal text-[16px] leading-[1.2] tracking-[-0.02em] text-black'>
        {cell.text}
      </span>
    </div>
  )
}

const PlanComparisonTable = () => {
  const {
    unlimited,
    light,
    hasBothTiers,
    isLoading: catalogLoading,
  } = useGlobalPlansCatalog()

  const unlimitedMonthly = unlimited.monthly
  const lightMonthly = light.monthly

  const { rows, isLoading: rowsLoading } = useGlobalPlanComparisonRows(
    unlimitedMonthly,
    lightMonthly
  )

  if (catalogLoading || rowsLoading || !hasBothTiers) {
    return null
  }

  if (unlimitedMonthly === null || lightMonthly === null || rows.length === 0) {
    return null
  }

  const unlimitedHref = buildGlobalPlanDestinationHref(unlimitedMonthly)
  const lightHref = buildGlobalPlanDestinationHref(lightMonthly)

  return (
    <section className='w-full bg-white pb-[40px] md:pb-[60px] lg:pb-[92px] overflow-hidden'>
      <div className='max-w-[1335px] mx-auto  px-5'>
        <div className='flex flex-col items-center mb-6 sm:mb-8 md:mb-10 lg:mb-12  text-center'>
          <h2 className='font-normal text-[22px] md:text-[26px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-black text-center'>
            <span className='text-[#FF063C]'> Compare plans</span>
            <br />
            Choose the best for you
          </h2>
        </div>

        <div className='max-w-[795px] w-full mx-auto  overflow-x-auto'>
          <div className='min-w-[700px]'>
            <div className='grid grid-cols-[1fr_1.2fr_1.2fr]'>
              <div></div>
              <div className='bg-[#00b093] text-white font-semibold text-[18px] text-center leading-[1.2] py-[20px] px-[16px] rounded-t-[14px] border-l border-[#E3E6EA]'>
                Unlimited Plan
              </div>
              <div className='bg-[#ff063c] text-white font-semibold text-[18px] text-center leading-[1.2] py-[20px] px-[16px] rounded-t-[14px] border-l  border-[#E3E6EA]'>
                Light Plan
              </div>
            </div>

            {rows.map((row: PlanComparisonRow, index: number) => (
              <div key={row.key} className='grid grid-cols-[1fr_1.2fr_1.2fr]'>
                <div
                  className={`flex flex-col items-center justify-center py-6 bg-[#F5F6F8] border-t border-b border-l border-r-0 border-[#E3E6EA] 
              ${index === 0 ? 'rounded-tl-[14px] border-t' : 'border-t-0'} 
              ${index === rows.length - 1 ? 'rounded-bl-[14px]' : ''}`}
                >
                  <Image
                    src={ROW_ICONS[row.key]}
                    alt={row.label}
                    width={24}
                    height={24}
                    className='mb-2.5'
                  />
                  <span className='font-normal text-[16px] leading-[1.2] tracking-[-0.02em] text-black text-center px-2'>
                    {row.label}
                  </span>
                </div>

                <div className='flex flex-col items-center justify-center py-6 bg-white border-t-0 border-b border-l border-r-0 border-[#E3E6EA] text-center px-4'>
                  <ComparisonCellContent cell={row.unlimited} />
                </div>

                <div
                  className={`flex flex-col items-center justify-center py-6 bg-white border-t-0 border-b border-l border-r border-[#E3E6EA] text-center px-4 ${index === rows.length - 1 ? 'rounded-br-[12px]' : ''}`}
                >
                  <ComparisonCellContent cell={row.light} />
                </div>
              </div>
            ))}

            <div className='grid grid-cols-[1fr_1.2fr_1.2fr] mt-6 gap-5.5'>
              <div></div>
              <Link
                href={unlimitedHref}
                className='bg-[#00B093] hover:bg-[#009681] text-white font-semibold text-[15px] leading-[1.2] tracking-normal rounded-[10px] py-[21px] px-[15px] transition-colors text-center no-underline'
              >
                Get Unlimited Plan
              </Link>
              <Link
                href={lightHref}
                className='bg-[#FF063C] hover:bg-[#E00536] text-white font-semibold text-[15px] leading-[1.2] tracking-normal rounded-[10px] py-[21px] px-[15px] transition-colors text-center no-underline'
              >
                Get Light Plan
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PlanComparisonTable
