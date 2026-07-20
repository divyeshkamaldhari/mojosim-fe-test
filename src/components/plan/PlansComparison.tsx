'use client'
import React from 'react'
import GlobalPlanCard from '@/components/plan/GlobalPlanCard'
import { useGlobalPlansCatalog } from '@/hooks/useGlobalPlansCatalog'

const PlansComparison = () => {
  const { unlimited, light, isLoading } = useGlobalPlansCatalog()

  if (isLoading) {
    return null
  }

  return (
    <section className='w-full bg-white pt-[50px] pb-[50px] md:pt-[100px] md:pb-[93px] flex flex-col items-center'>
      <div className='w-full max-w-[1335px] mx-auto px-5'>
        <h2 className='font-normal text-[22px] md:text-[26px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-black text-center max-w-[630px] mx-auto mb-[22px] md:mb-[28px] lg:mb-[34px]'>
          Stay connected with a global coverage in one single plan{' '}
          <span className='text-[#ff063c]'>Unlimited</span>
        </h2>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
          <GlobalPlanCard
            title='Unlimited Plan'
            dataMode='unlimited'
            bgClass='bg-[#E7F5FA]'
            toggleCheckedColor='peer-checked:bg-[#00b093]'
            ctaClass='bg-[#00B093] hover:bg-[#009681]'
            offer={unlimited}
            isUnavailable={unlimited.monthly === null}
          />
          <GlobalPlanCard
            title='Light Plan'
            dataMode='standard'
            bgClass='bg-[#F4EDE2]'
            toggleCheckedColor='peer-checked:bg-[#ff063c]'
            ctaClass='bg-[#FF063C] hover:bg-[#E00536]'
            offer={light}
            isUnavailable={light.monthly === null}
          />
        </div>
      </div>
    </section>
  )
}

export default PlansComparison
