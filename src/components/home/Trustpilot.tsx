'use client'

import { useTranslations } from 'next-intl'
import TrustpilotStarIcon from '@/assets/icons/trustpilot-star.svg'
import Image from 'next/image'
import Link from 'next/link'

import { useTrustpilotSummary } from '@/hooks/useTrustpilotSummary'

function Trustpilot() {
  const t = useTranslations('Trustpilot')
  const { loaded, profileUrl, reviewCountLabel, scoreLabel } =
    useTrustpilotSummary()

  if (!loaded) {
    return null
  }

  return (
    <section className='bg-[#F5F6F8] py-8'>
      <div className='max-w-[1335px] mx-auto  px-5'>
        <div className='flex items-center gap-5 group cursor-pointer flex-wrap'>
          <div className='flex items-baseline gap-[1px]'>
            <span className='text-[36px] font-extrabold leading-none tracking-tight text-black'>
              {scoreLabel}
            </span>
            <span className='font-normal text-[30px] leading-none tracking-[0] text-black'>
              /5
            </span>
          </div>
          <div className='flex space-x-0.5'>
            <Image
              src={TrustpilotStarIcon}
              alt='Trustpilot'
              width={40}
              height={38}
            />
          </div>
          <div className='font-normal text-base leading-none tracking-[0] text-black'>
            {t('basedOnPrefix')}{' '}
            <Link
              href={profileUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='text-black font-semibold underline decoration-solid decoration-[0px] underline-offset-2'
            >
              {t('reviewCount', { count: reviewCountLabel })}
            </Link>
            <br />
            {t('basedOnSuffix')}{' '}
            <Link
              href={profileUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='text-black font-semibold underline decoration-solid decoration-[0px] underline-offset-2'
            >
              TrustPilot
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Trustpilot
