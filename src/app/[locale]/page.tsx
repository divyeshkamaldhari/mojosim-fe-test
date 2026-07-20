import AppDownloadSection from '@/components/home/AppDownloadSection'
import Destinations from '@/components/home/Destinations'
import EsimInfoSection from '@/components/home/EsimInfoSection'
import FAQSection from '@/components/home/FAQSection'
import Features from '@/components/home/Features'
import Hero from '@/components/home/Hero'
import MojofeatureSection from '@/components/home/MojofeatureSection'
import StepsSection from '@/components/home/StepsSection'
import SustainabilitySection from '@/components/home/SustainabilitySection'
// import Trustpilot from '@/components/home/Trustpilot'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { routing } from '@/i18n/routing'
import { getPublishedContentBlock } from '@/lib/published-content'
import {
  HomeBenefitsGridCms,
  HomeEcoBannerCms,
  HomeFaqCms,
  HomeFeaturedPromoCardOneCms,
  HomeFeaturedPromoCardTwoCms,
  HomeHeroCms,
  HomeHighlightsCms,
  HomeStepsCms,
} from '@/interfaces/public-content.interface'
import {
  HOME_BENEFITS_GRID_CONTENT_KEY,
  HOME_ECO_BANNER_CONTENT_KEY,
  HOME_FAQ_CONTENT_KEY,
  HOME_FEATURED_PROMO_CARD_ONE_KEY,
  HOME_FEATURED_PROMO_CARD_TWO_KEY,
  HOME_HERO_CONTENT_KEY,
  HOME_HIGHLIGHTS_CONTENT_KEY,
  HOME_STEPS_CONTENT_KEY,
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
    namespace: 'HomePage',
  })

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default async function Home({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  const [
    homeHero,
    homeHighlights,
    promoCardOne,
    promoCardTwo,
    homeSteps,
    homeBenefitsGrid,
    homeEcoBanner,
    homeFaq,
  ] = await Promise.all([
    getPublishedContentBlock<HomeHeroCms>(HOME_HERO_CONTENT_KEY, locale),
    getPublishedContentBlock<HomeHighlightsCms>(
      HOME_HIGHLIGHTS_CONTENT_KEY,
      locale
    ),
    getPublishedContentBlock<HomeFeaturedPromoCardOneCms>(
      HOME_FEATURED_PROMO_CARD_ONE_KEY,
      locale
    ),
    getPublishedContentBlock<HomeFeaturedPromoCardTwoCms>(
      HOME_FEATURED_PROMO_CARD_TWO_KEY,
      locale
    ),
    getPublishedContentBlock<HomeStepsCms>(HOME_STEPS_CONTENT_KEY, locale),
    getPublishedContentBlock<HomeBenefitsGridCms>(
      HOME_BENEFITS_GRID_CONTENT_KEY,
      locale
    ),
    getPublishedContentBlock<HomeEcoBannerCms>(
      HOME_ECO_BANNER_CONTENT_KEY,
      locale
    ),
    getPublishedContentBlock<HomeFaqCms>(HOME_FAQ_CONTENT_KEY, locale),
  ])

  return (
    <main className='w-full flex flex-col min-h-screen items-center justify-center'>
      <div className='flex flex-col w-full'>
        <Hero cms={homeHero} />
        {/* <Trustpilot /> */}
        <Features cms={homeHighlights} />
        <Destinations />
        <EsimInfoSection cmsOne={promoCardOne} cmsTwo={promoCardTwo} />
        <StepsSection cms={homeSteps} />
        <MojofeatureSection cms={homeBenefitsGrid} />
        <SustainabilitySection cms={homeEcoBanner} />
        <FAQSection cms={homeFaq} />
        <AppDownloadSection />
      </div>
    </main>
  )
}
