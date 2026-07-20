'use client'

import type { ReactNode } from 'react'
import Image from 'next/image'
import { Suspense } from 'react'
import { useLocale, useTranslations } from 'next-intl'

import { useActiveDestinationCountry } from '@/components/destinations/DestinationsDataProvider'
import { useDestinationPageCountry } from '@/hooks/useDestinationPageCountry'
import { PATH_LIST } from '@/constants/pathlist'
import { Link } from '@/i18n/routing'

import whatsappIcon from '@/assets/icons/whatsapp-icon.svg'
import instagramIcon from '@/assets/icons/instagram-icon.svg'
import telegramIcon from '@/assets/icons/telegram-icon.svg'
import greenSimIcon from '@/assets/icons/green-sim.svg'
import unlimitedDataIcon from '@/assets/icons/unlimitted-data-icon.svg'
import support247Icon from '@/assets/icons/customer-spport247.svg'
import sharedDataIcon from '@/assets/icons/shared-data-icon.svg'
import clockLightningIcon from '@/assets/icons/clock-lightning.svg'

type AdvantageItem = {
  id:
    | 'whatsapp'
    | 'bestEsim'
    | 'unlimited'
    | 'support247'
    | 'immediate'
    | 'sharedData'
  icon: string
}

const ADVANTAGE_ITEMS: readonly AdvantageItem[] = [
  { id: 'whatsapp', icon: whatsappIcon },
  { id: 'bestEsim', icon: greenSimIcon },
  { id: 'unlimited', icon: unlimitedDataIcon },
  { id: 'support247', icon: support247Icon },
  { id: 'immediate', icon: clockLightningIcon },
  { id: 'sharedData', icon: sharedDataIcon },
]

function renderHighlight(chunks: ReactNode) {
  return <span className='font-bold'>{chunks}</span>
}

function countryLabelForLocale(iso: string, locale: string): string {
  const normalized = iso.toUpperCase() === 'UK' ? 'GB' : iso.toUpperCase()
  if (!/^[A-Z]{2}$/i.test(normalized)) return normalized
  try {
    return (
      new Intl.DisplayNames([locale], { type: 'region' }).of(normalized) ??
      normalized
    )
  } catch {
    return normalized
  }
}

const LEARN_MORE_CTA_CLASS =
  'inline-block bg-[#00B093] hover:bg-[#008a74] font-semibold text-[15px] leading-[1.2] tracking-normal py-[12px] px-[16px] w-full max-w-[174px] rounded-[10px] mt-[10px] text-white transition-colors text-center no-underline'

function DestinationAdvantagesContent() {
  const t = useTranslations('DestinationAdvantages')
  const locale = useLocale()
  const { countryCode: urlCountryCode } = useDestinationPageCountry()
  const { countryCode: effectiveCountryCode } =
    useActiveDestinationCountry(urlCountryCode)
  const countryParams = {
    countryName: countryLabelForLocale(effectiveCountryCode, locale),
  }

  const socialIcons = [
    { icon: whatsappIcon, alt: t('social.whatsappAlt') },
    { icon: instagramIcon, alt: t('social.instagramAlt') },
    { icon: telegramIcon, alt: t('social.telegramAlt') },
  ]

  return (
    <section className='w-full bg-[#F5F6F8] py-[40px] md:py-[60px]  lg:py-[80px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <header className='mx-auto max-w-[720px] text-center'>
          <h2 className='font-normal text-[22px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black'>
            {t('title', countryParams)}
          </h2>
          <h3 className='font-normal] text-[20px]  md:text-[22px] lg:text-[26px] leading-[1.2] tracking-[-0.02em] text-center text-black'>
            {t('subtitle')}
          </h3>
          <p className='mx-auto mt-4 max-w-[565px] font-normal text-[14px] md:text-[16px] leading-[1.2]  text-center text-[#2C2D30]'>
            {t('description')}
          </p>
          <Link href={PATH_LIST.DESTINATIONS} className={LEARN_MORE_CTA_CLASS}>
            {t('learnMore')}
          </Link>
        </header>

        <div className='mt-5 md:mt-7 lg:mt-14 grid grid-cols-1 gap-x-8 gap-y-[20px] md:gap-y-[40px] lg:gap-y-[60px] md:grid-cols-2 lg:grid-cols-3'>
          {ADVANTAGE_ITEMS.map(item => (
            <article
              key={item.id}
              className='mx-auto max-w-[360px] text-center'
            >
              <div className='mb-4 flex justify-center min-h-[40px] md:min-h-[64px]'>
                {item.id === 'whatsapp' ? (
                  <div className='flex items-center gap-3'>
                    {socialIcons.map(iconItem => (
                      <Image
                        key={iconItem.alt}
                        src={iconItem.icon}
                        alt={iconItem.alt}
                        width={34}
                        height={34}
                      />
                    ))}
                  </div>
                ) : (
                  <Image
                    src={item.icon}
                    alt={t(`items.${item.id}.iconAlt`)}
                    width={48}
                    height={48}
                  />
                )}
              </div>
              <h4 className='font-semibold text-[16px] md:text-[18px] lg:text-[20px] leading-[1.2] tracking-normal text-center mb-[6px] text-black'>
                {t(`items.${item.id}.title`, countryParams)}
              </h4>
              <p className='font-normal text-[14px] md:text-[16px] leading-[1.2] tracking-normal text-[#2C2D30] text-center'>
                {t.rich(`items.${item.id}.description`, {
                  ...countryParams,
                  highlight: renderHighlight,
                })}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function DestinationAdvantagesFallback() {
  return (
    <section
      className='w-full bg-[#F5F6F8] py-[40px] md:py-[60px]  lg:py-[80px]'
      aria-hidden
    >
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mx-auto h-[200px] max-w-[720px] rounded-[12px] bg-[#e8e9eb]' />
      </div>
    </section>
  )
}

export default function DestinationAdvantagesSection() {
  return (
    <Suspense fallback={<DestinationAdvantagesFallback />}>
      <DestinationAdvantagesContent />
    </Suspense>
  )
}
