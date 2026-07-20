'use client'

import { Rating } from '@mui/material'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

import { useTrustpilotSummary } from '@/hooks/useTrustpilotSummary'
import { TRUSTPILOT_RATING_SX } from '@/lib/trustpilot-summary'

type TrustpilotRatingBadgeProps = Readonly<{
  className?: string
  reviewLinkClassName?: string
}>

export default function TrustpilotRatingBadge({
  className = '',
  reviewLinkClassName = 'text-black underline',
}: TrustpilotRatingBadgeProps) {
  const t = useTranslations('Trustpilot')
  const { loaded, display, profileUrl, reviewCountLabel, ratingLabel } =
    useTrustpilotSummary()

  if (!loaded) {
    return null
  }

  return (
    <div className={className}>
      <div className='flex items-center gap-2'>
        <span className='font-normal text-[14px] md:text-[16px] leading-[1.2] tracking-normal text-black'>
          {ratingLabel}
        </span>
        <Rating
          value={display.stars}
          precision={0.5}
          readOnly
          size='small'
          sx={TRUSTPILOT_RATING_SX}
        />
      </div>
      <p className='mt-1 font-normal text-[14px] md:text-[16px] leading-[1.2] tracking-normal text-black'>
        {t('basedOnPrefix')}{' '}
        <Link
          className={reviewLinkClassName}
          href={profileUrl}
          target='_blank'
          rel='noopener noreferrer'
        >
          {t('reviewCount', { count: reviewCountLabel })}
        </Link>{' '}
        {t('basedOnSuffix')} <strong>TrustPilot</strong>
      </p>
    </div>
  )
}
