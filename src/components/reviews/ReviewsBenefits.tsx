'use client'

import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

import redInfiniteIcon from '@/assets/icons/red-infinite.svg'
import redMeaterIcon from '@/assets/icons/red-meater.svg'
import redHospotIcon from '@/assets/icons/red-hospot-icon.svg'
import redCustomerSupportIcon from '@/assets/icons/red-customer-support.svg'

type Benefit = {
  id: 'dataPlans' | 'fastInternet' | 'noRoaming' | 'support'
  icon: string
}

const BENEFITS: Benefit[] = [
  { id: 'dataPlans', icon: redInfiniteIcon },
  { id: 'fastInternet', icon: redMeaterIcon },
  { id: 'noRoaming', icon: redHospotIcon },
  { id: 'support', icon: redCustomerSupportIcon },
]

export default function ReviewsBenefits() {
  const t = useTranslations('ReviewsBenefits')

  return (
    <section className='w-full bg-white'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mx-auto flex flex-col items-center'>
          <h2 className='max-w-[702px] mx-auto w-full text-center font-normal text-[20px] md:text-[24px] lg:text-[30px] leading-[100%] tracking-[-0.02em] text-black text-center mb-8'>
            {t('title')}
          </h2>

          <div className='grid w-full grid-cols-1 gap-[30px] sm:grid-cols-2 lg:grid-cols-4'>
            {BENEFITS.map(b => (
              <div
                key={b.id}
                className='rounded-[10px] border border-[#DEDEDE] bg-[#F5FBFF] p-[24px]'
              >
                <div className='mx-auto mb-4 flex h-[42px] w-[42px] items-center justify-center'>
                  <Image
                    src={b.icon}
                    alt={t(`${b.id}.iconAlt`)}
                    width={42}
                    height={42}
                    className='object-contain'
                  />
                </div>
                <p className='font-semibold text-[16px] leading-[1.2] tracking-normal text-center text-[#2C2D30] mb-[8px]'>
                  {t(`${b.id}.title`)}
                </p>
                <p className='font-normal text-[16px] leading-[1.2] tracking-normal text-center text-[#64666B]'>
                  {t(`${b.id}.description`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
