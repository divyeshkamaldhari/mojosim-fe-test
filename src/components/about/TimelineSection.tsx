'use client'

import React from 'react'
import { useTranslations } from 'next-intl'

import type { AboutJourneyTimelineCms } from '@/lib/published-content'

type TimelineEvent = {
  year: string
  title: string
  description: string
}

const fallbackTimelineEvents: TimelineEvent[] = [
  {
    year: '2017',
    title: 'Where it all began',
    description:
      'During a trip to Thailand, Pedro and Lidia, the founders of mojoSim, faced the frustration of having no internet connection abroad. Inspired by their struggle, they came up with a simple yet brilliant idea: letting travelers buy data plans for any destination!',
  },
  {
    year: '2018',
    title: 'Revolutionizing the industry',
    description:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled.",
  },
  {
    year: '2023',
    title: 'Building a global team',
    description:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled.",
  },
  {
    year: '2024',
    title: 'Expanding Horizons',
    description:
      'Continuously growing our network to cover over 160 destinations with high-speed 5G connectivity for all travelers.',
  },
]

function TimelineCard({ event }: Readonly<{ event: TimelineEvent }>) {
  return (
    <article className='w-[min(85vw,340px)] shrink-0 border border-[#DEDEDE] p-6 rounded-[10px] bg-white md:w-[min(45vw,380px)] lg:w-[min(45vw,642px)]'>
      <div className='inline-block bg-[#B2E0E6] rounded-[7px] text-[16px] font-normal leading-[1.2] tracking-normal text-[#2C2D30] py-[5px] px-[12px] mb-2.5'>
        {event.year}
      </div>
      <h3 className='text-[16px] lg:text-[20px] font-semibold leading-[1.2] tracking-normal text-[#2C2D30] mb-2'>
        {event.title}
      </h3>
      <p className='line-clamp-4 text-[14px] lg:text-[16px] font-normal leading-[1.2] tracking-normal text-[#2C2D30]'>
        {event.description}
      </p>
    </article>
  )
}

function normalizeTimelineItems(
  items: AboutJourneyTimelineCms['items'] | undefined
): TimelineEvent[] {
  if (!Array.isArray(items) || items.length === 0) return []

  return items
    .map(item => ({
      year: (item.year ?? '').trim(),
      title: (item.title ?? '').trim(),
      description: (item.description ?? '').trim(),
    }))
    .filter(
      item =>
        item.year.length > 0 ||
        item.title.length > 0 ||
        item.description.length > 0
    )
}

type TimelineSectionProps = Readonly<{
  /** Published `aboutJourneyTimeline` block; falls back to translations + static milestones when null. */
  cms?: AboutJourneyTimelineCms | null
}>

export default function TimelineSection({ cms = null }: TimelineSectionProps) {
  const t = useTranslations('AboutPage')

  const heading = cms?.heading?.trim() ? cms.heading : t('timelineTitle')
  const intro = cms?.intro?.trim() ? cms.intro : t('timelineDescription')
  const cmsEvents = normalizeTimelineItems(cms?.items)
  const events: TimelineEvent[] =
    cmsEvents.length > 0 ? cmsEvents : fallbackTimelineEvents

  const loopedEvents = [...events, ...events]

  return (
    <section className='flex w-full justify-center pt-[60px] pb-[60px] md:pt-[80px] md:pb-[80px] lg:pt-[100px] lg:pb-[100px] overflow-hidden'>
      <div className='w-full max-w-[1335px] mx-auto  px-5'>
        <div className='relative flex flex-col items-center'>
          <div className='mb-[49px] text-center'>
            <h2 className='text-[22px] md:text-[26px] lg:text-[30px] font-normal leading-[1.2] tracking-[-0.02em] mb-2.5 text-center text-black'>
              {' '}
              {heading}
            </h2>
            <p className='max-w-[975px] w-full text-[16px] font-normal leading-[1.2] tracking-normal text-center text-[#2C2D30]'>
              {intro}
            </p>
          </div>

          <div className='w-full' aria-label={t('timelineMarqueeLabel')}>
            <div className='about-timeline-marquee-track'>
              {loopedEvents.map((event, index) => (
                <TimelineCard
                  key={`${event.year}-${event.title}-${index}`}
                  event={event}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
