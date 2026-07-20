'use client'

import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

import globaleCoverageImg from '@/assets/images/globale-coverage.svg'
import flexibilityImg from '@/assets/images/flexibility.png'
import manSittingSofaImg from '@/assets/images/man-sitting-sofa.png'
import { Link } from '@/i18n/routing'
import { useGlobalPlanStartingPrice } from '@/hooks/useGlobalPlanStartingPrice'

type Benefit = {
  className: string
  title: string
  description: string
  imageAlt: string
  imageSrc: typeof globaleCoverageImg
}

function renderPlansHeroTitleHighlight(chunks: React.ReactNode) {
  return <span className='text-secondary'>{chunks}</span>
}

export default function PlansHero() {
  const t = useTranslations('PlansHero')
  const { startingPriceLabel, ctaHref } = useGlobalPlanStartingPrice()
  const subtitleLead = t.has('subtitleLead') ? t('subtitleLead') : t('subtitle')

  const benefits: Benefit[] = [
    {
      title: t('benefits.globalCoverage.title'),
      className: 'first-card',
      description: t('benefits.globalCoverage.description'),
      imageAlt: t('benefits.globalCoverage.imageAlt'),
      imageSrc: globaleCoverageImg,
    },
    {
      className: 'second-card',
      title: t('benefits.flexibility.title'),
      description: t('benefits.flexibility.description'),
      imageAlt: t('benefits.flexibility.imageAlt'),
      imageSrc: flexibilityImg,
    },
    {
      className: 'third-card',
      title: t('benefits.multiDevice.title'),
      description: t('benefits.multiDevice.description'),
      imageAlt: t('benefits.multiDevice.imageAlt'),
      imageSrc: manSittingSofaImg,
    },
  ]

  return (
    <section className='w-full bg-linear-to-b from-white to-[#EEF2F3] pt-[30px] pb-[25px] md:pt-[60px] md:pb-[45px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8'>
          {/* Left copy */}
          <div className='lg:col-span-6'>
            <p className='text-[18px] font-normal leading-[100%] text-black mb-3'>
              {t('kicker')}
            </p>

            <h1 className='max-w-[500px] text-[30px] sm:text-[32px] md:text-[40px] lg:text-[45px] xl:text-[50px] font-normal leading-[1.1] tracking-[-0.03em] text-black mb-2'>
              {t.rich('title', {
                highlight: renderPlansHeroTitleHighlight,
              })}
            </h1>

            <p className='text-[16px] font-normal leading-[1.2] tracking-normal text-black mb-4 w-full max-w-[580px]'>
              {subtitleLead}
              {startingPriceLabel !== null ? (
                <>
                  {' '}
                  {t.has('subtitlePricing')
                    ? t('subtitlePricing', { price: startingPriceLabel })
                    : `Starting from ${startingPriceLabel}/month, cancel anytime.`}
                </>
              ) : null}
            </p>

            <Link
              href={ctaHref}
              className='inline-flex items-center justify-center bg-primary font-semibold text-[15px] leading-[1.2] tracking-[0em] rounded-[10px] w-full max-w-[224px] py-[17px] px-[16px] text-white transition-colors hover:bg-primary/90'
            >
              {t('cta')}
            </Link>
          </div>

          {/* Right benefits */}
          <div className='lg:col-span-6'>
            <div className='flex flex-col items-start gap-6 gap-y-[10px] discover-card-wrapper'>
              {benefits.map(b => (
                <div
                  key={b.title}
                  className={`relative flex items-center ${b.className}`}
                >
                  {/* Left Image (Floating style) */}
                  <div className='h-[100px] w-[100px] md:h-[130px] md:w-[130px] relative z-10'>
                    <Image
                      src={b.imageSrc}
                      alt={b.imageAlt}
                      className='object-contain'
                      style={{ height: '100%' }}
                    />
                  </div>

                  {/* Card */}
                  <div className='card-box w-full rounded-[10px] border border-[#DFDCDC] py-[12px] md:py-[18px] px-[40px] -ml-[26px]'>
                    <p className='font-normal text-[16px] md:text-[20px] lg:text-[22px] leading-[1.2] tracking-normal text-black mb-[3px]'>
                      {b.title}
                    </p>
                    <p className='font-normal text-[14px] md:text-[16px] leading-[1.2] tracking-normal text-[#2C2D30]'>
                      {b.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
