import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import alwaysOnIcon from '@/assets/icons/always-on-icon.svg'
import globalCoverageIcon from '@/assets/icons/global-coverage-icon.svg'
import unlimitedDataIcon from '@/assets/icons/unlimitted-data-icon.svg'
import sharedDataIcon from '@/assets/icons/shared-data-icon.svg'
import cancelAnytimeIcon from '@/assets/icons/cancel-anytime-icon.svg'
import supportIcon from '@/assets/icons/support-twenty-four-seven-icon.svg'

type FeatureDefinition = {
  id: string
  icon: string
}

const featureDefinitions: FeatureDefinition[] = [
  { id: 'alwaysOn', icon: alwaysOnIcon },
  { id: 'globalCoverage', icon: globalCoverageIcon },
  { id: 'unlimitedData', icon: unlimitedDataIcon },
  { id: 'shareInternet', icon: sharedDataIcon },
  { id: 'cancelAnytime', icon: cancelAnytimeIcon },
  { id: 'support', icon: supportIcon },
]

const FeaturesSection = () => {
  const t = useTranslations('PlansFeaturesSection')

  return (
    <section className='bg-[#F9FBFF] pt-[40px] pb-[56px] sm:pt-[50px] sm:pb-[70px] md:pt-[60px] md:pb-[85px] lg:pt-[70px] lg:pb-[96px]'>
      <div className='max-w-[1335px] mx-auto  px-5'>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-[30px] md:gap-y-[60px]'>
          {featureDefinitions.map(feature => (
            <div
              key={feature.id}
              className='flex flex-col items-center text-center'
            >
              <div className='mb-[14px] relative w-[70px] h-[70px] flex items-center justify-center'>
                <Image
                  src={feature.icon}
                  alt={t(`${feature.id}.iconAlt`)}
                  fill
                  className='object-contain'
                />
              </div>
              <h3 className='font-semibold text-[16px] sm:text-[18px] md:text-[19px] lg:text-[20px] leading-none tracking-normal text-[#2C2D30] text-center mb-[6px]'>
                {t(`${feature.id}.title`)}
              </h3>
              <p className='font-normal text-[14px] md:text-[16px] leading-[1.2] tracking-normal text-[#2C2D30] text-center w-full max-w-[361px]'>
                {t(`${feature.id}.description`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturesSection
