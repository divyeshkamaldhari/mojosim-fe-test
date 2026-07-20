'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { Rating } from '@mui/material'
import { useTranslations } from 'next-intl'

import blondeHairGirlImg from '@/assets/images/blonde-hair-girl.png'
import blueTshirtMenImg from '@/assets/images/blue-tshirt-men.png'
import orangeTshirtGirlImg from '@/assets/images/orange-tshirt-girl.png'
import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { resolveContentMediaUrl } from '@/lib/published-content'
import FallbackImage from '@/components/home/FallbackImage'
import { ReviewHeroCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

type ReviewCardModel = {
  id: string
  name: string
  dateLabel: string
  body: React.ReactNode
  avatarAlt: string
  avatarSrc: typeof blondeHairGirlImg | string
  avatarFallbackSrc: typeof blondeHairGirlImg
  rating: number
}

type TabId = 'packages' | 'locations'

const RATING_SX = {
  '& .MuiRating-iconFilled': { color: '#FBBF24' },
  '& .MuiRating-iconEmpty': { color: '#E5E7EB' },
} as const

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

function WebsiteReviewCard({
  card,
}: Readonly<{
  card: ReviewCardModel
}>) {
  return (
    <article className='h-full rounded-[10px] bg-white border border-[#DEDEDE] p-[24px]'>
      <div className='flex items-start gap-3 mb-[12px]'>
        <div className='relative h-[82px] w-[82px] shrink-0 overflow-hidden rounded-full bg-[#F3F4F6]'>
          <FallbackImage
            src={card.avatarSrc}
            fallbackSrc={card.avatarFallbackSrc}
            alt={card.avatarAlt}
            fill
            className='object-cover'
            sizes='90px'
          />
        </div>

        <div className='min-w-0'>
          <div className='flex items-center gap-2 mb-[5px]'>
            <Rating
              value={card.rating}
              readOnly
              size='medium'
              precision={0.5}
              sx={RATING_SX}
            />
          </div>

          <div className='font-semibold text-[16px] leading-[1.2] tracking-normal text-black mb-[5px]'>
            {card.name}
          </div>
          <div className='font-normal text-[15px] leading-[1.2] tracking-normal text-[#75777D]'>
            {card.dateLabel}
          </div>
        </div>
      </div>

      <div className='font-normal text-[15px] leading-[1.2] tracking-normal text-[#2C2D30]'>
        {card.body}
      </div>
    </article>
  )
}

type WebsiteReviewsCarouselProps = Readonly<{
  /** Published `reviewHero` block; missing/invalid payload falls back to translation-driven cards. */
  cms?: ReviewHeroCms | null
}>

export default function WebsiteReviewsCarousel({
  cms = null,
}: WebsiteReviewsCarouselProps) {
  const t = useTranslations('WebsiteReviews')

  const fallbackTabs: { id: TabId; label: string }[] = useMemo(
    () => [
      { id: 'packages', label: t('tabs.packages') },
      { id: 'locations', label: t('tabs.locations') },
    ],
    [t]
  )

  const cmsTabs = useMemo(() => {
    const raw = cms?.tabs
    if (!Array.isArray(raw) || raw.length === 0) return []

    return raw
      .map(tab => {
        const key = tab.key?.trim() ?? ''
        const label = tab.label?.trim() ?? ''
        if (!key || !label) return null
        return { id: key, label }
      })
      .filter((tab): tab is { id: string; label: string } => tab !== null)
  }, [cms?.tabs])

  const tabs: { id: string; label: string }[] =
    cmsTabs.length > 0 ? cmsTabs : fallbackTabs

  const [activeTab, setActiveTab] = useState<string>(
    cms?.activeTab?.trim() || tabs[0]?.id || 'packages'
  )

  useEffect(() => {
    const preferred = cms?.activeTab?.trim()
    if (preferred && tabs.some(tab => tab.id === preferred)) {
      setActiveTab(preferred)
      return
    }
    setActiveTab(tabs[0]?.id ?? 'packages')
  }, [cms?.activeTab, tabs])

  const fallbackCards: ReviewCardModel[] = useMemo(() => {
    const prefix: TabId = activeTab === 'locations' ? 'locations' : 'packages'
    return [
      {
        id: `${prefix}-james`,
        name: t(`${prefix}.cards.james.name`),
        dateLabel: t(`${prefix}.cards.james.dateLabel`),
        body: t(`${prefix}.cards.james.body`),
        avatarAlt: t(`${prefix}.cards.james.avatarAlt`),
        avatarSrc: blueTshirtMenImg,
        avatarFallbackSrc: blueTshirtMenImg,
        rating: 5,
      },
      {
        id: `${prefix}-sophia`,
        name: t(`${prefix}.cards.sophia.name`),
        dateLabel: t(`${prefix}.cards.sophia.dateLabel`),
        body: t(`${prefix}.cards.sophia.body`),
        avatarAlt: t(`${prefix}.cards.sophia.avatarAlt`),
        avatarSrc: blondeHairGirlImg,
        avatarFallbackSrc: blondeHairGirlImg,
        rating: 5,
      },
      {
        id: `${prefix}-olivia`,
        name: t(`${prefix}.cards.olivia.name`),
        dateLabel: t(`${prefix}.cards.olivia.dateLabel`),
        body: t(`${prefix}.cards.olivia.body`),
        avatarAlt: t(`${prefix}.cards.olivia.avatarAlt`),
        avatarSrc: orangeTshirtGirlImg,
        avatarFallbackSrc: orangeTshirtGirlImg,
        rating: 5,
      },
    ]
  }, [activeTab, t])

  const cards: ReviewCardModel[] = useMemo(() => {
    const rawReviews = cms?.reviews
    if (!Array.isArray(rawReviews) || rawReviews.length === 0)
      return fallbackCards

    const filtered = rawReviews.filter(
      review =>
        review?.category?.trim() === activeTab ||
        (!review?.category?.trim() && activeTab === tabs[0]?.id)
    )
    if (filtered.length === 0) return fallbackCards

    return filtered.map((review, index) => {
      const fallbackAvatar =
        fallbackCards[index % fallbackCards.length].avatarFallbackSrc
      const avatarUrl = review.avatarUrl?.trim() ?? ''
      const resolvedAvatar = avatarUrl
        ? resolveContentMediaUrl(avatarUrl)
        : fallbackAvatar
      const rating = Number.isFinite(review.rating)
        ? Math.max(1, Math.min(5, review.rating))
        : 5
      const bodyHtml = capitalizeFirstLetter(review.text ?? '')
      const body = hasVisibleRichText(bodyHtml) ? (
        <div
          className='review-hero-cms-text [&_p]:m-0 [&_p+p]:mt-2'
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        />
      ) : (
        fallbackCards[index % fallbackCards.length].body
      )

      return {
        id: `${review.category || activeTab}-${review.name || 'review'}-${String(index)}`,
        name:
          review.name?.trim() ||
          fallbackCards[index % fallbackCards.length].name,
        dateLabel:
          review.date?.trim() ||
          fallbackCards[index % fallbackCards.length].dateLabel,
        body,
        avatarAlt: review.name?.trim()
          ? `${review.name.trim()} avatar`
          : fallbackCards[index % fallbackCards.length].avatarAlt,
        avatarSrc: resolvedAvatar,
        avatarFallbackSrc: fallbackAvatar,
        rating,
      }
    })
  }, [cms?.reviews, activeTab, tabs, fallbackCards])

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'center',
    containScroll: 'trimSnaps',
  })

  // Reset carousel when tab changes (best UX).
  useEffect(() => {
    emblaApi?.reInit()
    emblaApi?.scrollTo(0)
  }, [activeTab, emblaApi])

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
    <section className='w-full bg-white pb-[40px] md:pb-[80px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mx-auto flex  flex-col items-center justify-center'>
          <div className='text-center'>
            <h2 className='font-normal text-[20px] md:text-[24px] lg:text-[30px] leading-[100%] tracking-[-0.02em] text-center text-black mb-[10px] '>
              {hasVisibleRichText(capitalizeFirstLetter(cms?.title)) ? (
                <span
                  className='review-hero-cms-title [&_p]:m-0 [&_p+p]:mt-2'
                  dangerouslySetInnerHTML={{
                    __html: capitalizeFirstLetter(cms!.title),
                  }}
                />
              ) : (
                t('title')
              )}
            </h2>
            <p className='font-normal text-[14px] md:text-[16px] leading-[100%] tracking-normal text-center text-[#2C2D30] mb-[15px] md:mb-[25px] lg:mb-[33px]'>
              {hasVisibleRichText(capitalizeFirstLetter(cms?.subtitle)) ? (
                <span
                  className='review-hero-cms-subtitle [&_p]:m-0 [&_p+p]:mt-2'
                  dangerouslySetInnerHTML={{
                    __html: capitalizeFirstLetter(cms!.subtitle),
                  }}
                />
              ) : (
                t('subtitle')
              )}
            </p>
          </div>

          <div className='flex items-center justify-center gap-3'>
            {tabs.map(tab => {
              const isActive = tab.id === activeTab
              return (
                <button
                  key={tab.id}
                  type='button'
                  onClick={() => setActiveTab(tab.id)}
                  className={`text-[15px] leading-[1.2] tracking-normal text-center px-[20px] py-[10px] border border-[#C3C3C3] rounded-[10px]  transition-colors ${
                    isActive
                      ? 'border-2 border-primary text-black'
                      : 'border-[#E5E7EB] text-[#6B7280]'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className='mt-5 md:mt-8 w-full'>
            <div className='overflow-hidden' ref={emblaRef}>
              <div className='flex gap-6'>
                {cards.map(card => (
                  <div
                    key={card.id}
                    className='flex-[0_0_85%] md:flex-[0_0_48%] lg:flex-[0_0_32%] min-w-0'
                  >
                    <WebsiteReviewCard card={card} />
                  </div>
                ))}
              </div>
            </div>

            <div className='mt-6 flex items-center justify-center gap-2'>
              {scrollSnaps.map((_, index) => (
                <DotButton
                  key={`dot-${cards[index]?.id ?? String(index)}`}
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
