'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'

import { useTrustpilotSummary } from '@/hooks/useTrustpilotSummary'

const TrustpilotReview = () => {
  const t = useTranslations('Trustpilot')
  const { loaded, profileUrl, reviewCountLabel, scoreLabel } =
    useTrustpilotSummary()

  if (!loaded) {
    return null
  }

  return (
    <section className='w-full bg-[#E8EAEF] py-[25px]'>
      <div className='max-w-[1335px] mx-auto  px-5  flex flex-col sm:flex-row items-center justify-center gap-6 text-center'>
        <div className='flex items-center gap-2'>
          <div className='flex items-baseline mb-0.5'>
            <span className='font-normal text-[46px] leading-none tracking-normal text-black'>
              {scoreLabel}
            </span>
            <span className='text-[18px] md:text-[30px] font-medium text-[#111827] ml-1'>
              /5
            </span>
          </div>
        </div>

        <div className='hidden sm:flex items-center'>
          <svg
            xmlns='http://www.w3.org/2000/svg'
            width='40'
            height='38'
            viewBox='0 0 40 38'
            fill='none'
          >
            <g clipPath='url(#clip0_127_1332)'>
              <path
                d='M39.9751 14.5212H24.7028L20.0015 0L15.2723 14.5212L0 14.4934L12.3514 23.4788L7.62225 38L19.9736 29.0146L32.325 38L27.6237 23.4788L39.9751 14.5212Z'
                fill='#51B47F'
              />
              <path
                d='M28.6803 26.7611L27.6232 23.4785L20.001 29.0144L28.6803 26.7611Z'
                fill='#20502D'
              />
            </g>
            <defs>
              <clipPath id='clip0_127_1332'>
                <rect width='40' height='38' fill='white' />
              </clipPath>
            </defs>
          </svg>
        </div>

        <div className='flex flex-col justify-center gap-0.5'>
          <p className='font-normal text-base leading-none tracking-[0] text-black'>
            {t('basedOnPrefix')}{' '}
            <Link
              href={profileUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='font-bold underline decoration-1 underline-offset-2'
            >
              {t('reviewCount', { count: reviewCountLabel })}
            </Link>
          </p>
          <p className='font-normal text-base leading-none tracking-[0] text-black'>
            {t('basedOnSuffix')}{' '}
            <Link
              href={profileUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='font-bold underline decoration-1 underline-offset-2'
            >
              TrustPilot
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}

export default TrustpilotReview
