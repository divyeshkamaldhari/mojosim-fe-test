import React from 'react'
import AboutHero from '@/components/about/AboutHero'
import WhatMakesUsUnique from '@/components/about/WhatMakesUsUnique'
import HearItFromOurPeople from '@/components/about/HearItFromOurPeople'
import TimelineSection from '@/components/about/TimelineSection'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { routing } from '@/i18n/routing'
import {
  AboutJourneyTimelineCms,
  getPublishedContentBlock,
} from '@/lib/published-content'
import {
  AboutHeroCms,
  AboutTeamTestimonialsCms,
} from '@/interfaces/public-content.interface'
import {
  ABOUT_HERO_CONTENT_KEY,
  ABOUT_JOURNEY_TIMELINE_CONTENT_KEY,
  ABOUT_TEAM_TESTIMONIALS_CONTENT_KEY,
} from '@/constants/public-content'

// eslint-disable-next-line react-refresh/only-export-components
export async function generateMetadata({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>
}>): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({
    locale: locale as (typeof routing.locales)[number],
    namespace: 'AboutPage',
  })

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default async function AboutPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  const [aboutHero, journeyTimeline, teamTestimonials] = await Promise.all([
    getPublishedContentBlock<AboutHeroCms>(ABOUT_HERO_CONTENT_KEY, locale),
    getPublishedContentBlock<AboutJourneyTimelineCms>(
      ABOUT_JOURNEY_TIMELINE_CONTENT_KEY,
      locale
    ),
    getPublishedContentBlock<AboutTeamTestimonialsCms>(
      ABOUT_TEAM_TESTIMONIALS_CONTENT_KEY,
      locale
    ),
  ])

  return (
    <main className='flex min-h-screen w-full flex-col bg-white pt-[122px]'>
      <AboutHero cms={aboutHero} />
      <TimelineSection cms={journeyTimeline} />
      <WhatMakesUsUnique />
      <HearItFromOurPeople cms={teamTestimonials} />
    </main>
  )
}
