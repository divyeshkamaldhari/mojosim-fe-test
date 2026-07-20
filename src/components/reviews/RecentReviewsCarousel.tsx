'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { useTranslations } from 'next-intl'
// import TrustpilotIcon from '@/assets/icons/trustpilot-star.svg'
// import Image from 'next/image'

// import { useTrustpilotSummary } from '@/hooks/useTrustpilotSummary'
// import { TRUSTPILOT_RATING_SX } from '@/lib/trustpilot-summary'

type Review = {
  id: string
  name: string
  rating: number
  dateLabel: React.ReactNode
  body: string
}

function DotButton({
  selected,
  onClick,
}: Readonly<{ selected: boolean; onClick: () => void }>) {
  return (
    <button
      type='button'
      onClick={onClick}
      aria-label='Go to slide'
      className={`h-2 w-2 rounded-full transition-colors ${
        selected ? 'bg-[#6C6C6C]' : 'bg-[#CECECE]'
      }`}
    />
  )
}

function ReviewCard({ review }: Readonly<{ review: Review }>) {
  return (
    <article className='h-full rounded-[10px] bg-white border border-[#DEDEDE] p-[24px]'>
      <div className='font-normal text-[16px] leading-[100%] tracking-normal text-black mb-[12px]'>
        {review.name}
      </div>

      {/* <div className='flex items-center gap-2 mb-[12px]'>
        <Image src={TrustpilotIcon} alt='Trustpilot' width={24} height={24} />
        <span className='font-semibold text-[16px] leading-[1.2] tracking-normal text-black '>
          TrustPilot {review.rating}/5
        </span>
      </div> */}

      <div className='my-3 flex items-center gap-2'>
        <span className='font-normal text-[15px] leading-[1.2] tracking-normal text-[#75777D]'>
          {review.dateLabel}
        </span>
      </div>

      <p className='font-normal text-[15px] leading-[1.2] tracking-normal text-[#2C2D30]'>
        {review.body}
      </p>
    </article>
  )
}

function renderRecentReviewsCarouselHighlight(chunks: React.ReactNode) {
  return <span className='text-black font-semibold'>{chunks}</span>
}

export default function RecentReviewsCarousel() {
  const t = useTranslations('RecentReviews')
  // const tTrustpilot = useTranslations('Trustpilot')
  // const { loaded, display, profileUrl, reviewCountLabel, ratingLabel } =
  //   useTrustpilotSummary()
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
  })

  const reviews: Review[] = useMemo(
    () => [
      {
        id: 'james-miller',
        name: t('cards.james.name'),
        rating: 5,
        dateLabel: t.rich('cards.james.dateLabel', {
          highlight: renderRecentReviewsCarouselHighlight,
        }),
        body: t('cards.james.body'),
      },
      {
        id: 'sophia-garcia',
        name: t('cards.sophia.name'),
        rating: 5,
        dateLabel: t.rich('cards.sophia.dateLabel', {
          highlight: renderRecentReviewsCarouselHighlight,
        }),
        body: t('cards.sophia.body'),
      },
      {
        id: 'olivia-smith',
        name: t('cards.olivia.name'),
        rating: 5,
        dateLabel: t.rich('cards.olivia.dateLabel', {
          highlight: renderRecentReviewsCarouselHighlight,
        }),
        body: t('cards.olivia.body'),
      },
      {
        id: 'michael-davis',
        name: t('cards.michael.name'),
        rating: 5,
        dateLabel: t.rich('cards.michael.dateLabel', {
          highlight: renderRecentReviewsCarouselHighlight,
        }),
        body: t('cards.michael.body'),
      },
    ],
    [t]
  )

  const [selectedIndex, setSelectedIndex] = useState(0)
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([])

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    setScrollSnaps(emblaApi.scrollSnapList())
    onSelect()
    emblaApi.on('select', onSelect)
    emblaApi.on('reInit', () => {
      setScrollSnaps(emblaApi.scrollSnapList())
      onSelect()
    })
  }, [emblaApi, onSelect])

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index)
    },
    [emblaApi]
  )

  return (
    <section className='w-full pt-[60px] pb-[40px]  md:pt-[80px] md:pb-[60px] lg:pt-[110px] lg:pb-[80px] bg-white'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mx-auto flex  flex-col items-center'>
          <div className='text-center'>
            <h2 className='font-normal text-[20px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black mb-[10px]'>
              {t('title')}
            </h2>
            {/* <div className='flex flex-wrap items-center justify-center gap-2 font-normal text-[14px] md:text-[16px] text-black leading-[1.2] tracking-normal'>
              {loaded ? (
                <>
                  <span>{ratingLabel}</span>
                  <Rating
                    value={display.stars}
                    precision={0.5}
                    readOnly
                    size='small'
                    sx={TRUSTPILOT_RATING_SX}
                  />
                  <span>
                    {tTrustpilot('basedOnPrefix')}{' '}
                    <Link
                      href={profileUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-black! font-semibold underline decoration-black! visited:text-black! hover:text-black! active:text-black!'
                    >
                      {tTrustpilot('reviewCount', { count: reviewCountLabel })}
                    </Link>{' '}
                    {tTrustpilot('basedOnSuffix')}
                  </span>
                  <span className='font-semibold text-[16px] tracking-normal'>
                    {t('trustpilot')}
                  </span>
                </>
              ) : null}
            </div> */}
          </div>

          <div className='mt-9 w-full'>
            <div className='overflow-hidden' ref={emblaRef}>
              <div className='flex gap-6'>
                {reviews.map(r => (
                  <div
                    key={r.id}
                    className='flex-[0_0_85%] md:flex-[0_0_49%] min-w-0'
                  >
                    <ReviewCard review={r} />
                  </div>
                ))}
              </div>
            </div>

            <div className='mt-6 flex items-center justify-center gap-2'>
              {scrollSnaps.map((_, index) => (
                <DotButton
                  key={`dot-${reviews[index]?.id ?? String(index)}`}
                  selected={index === selectedIndex}
                  onClick={() => scrollTo(index)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
