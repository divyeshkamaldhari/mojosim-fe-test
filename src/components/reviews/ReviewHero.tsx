'use client'

import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

import boyStarsImg from '@/assets/images/boy-stars.svg'

export default function ReviewHero() {
  const t = useTranslations('ReviewsHero')

  return (
    <section className='pt-[32px] pb-[40px] md:pt-[50px] md:pb-[60px] lg:pt-[64px] lg:pb-[80px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mx-auto flex w-full max-w-[550px] flex-col items-center text-center'>
          <div className='relative h-[180px] md:h-[225px] w-full max-w-[280px] md:max-w-[360px] mb-4'>
            <Image
              src={boyStarsImg}
              alt={t('imageAlt')}
              fill
              className='object-contain'
              sizes='(max-width: 600px) 100vw, 550px'
              priority
            />
          </div>

          <h1 className='font-normal text-[24px] md:text-[32px] lg:text-[40px] leading-[1.2] tracking-[-0.03em] text-center text-black mb-[10px]'>
            {t('title')}
          </h1>
          <p className='font-normal text-[16px] md:text-[18px] leading-[100%] tracking-[0em] text-center text-black'>
            {t('subtitle')}
          </p>
        </div>
      </div>
    </section>
  )
}
