import ReviewHero from '@/components/reviews/ReviewHero'
import ReviewsBenefits from '@/components/reviews/ReviewsBenefits'
import RecentReviewsCarousel from '@/components/reviews/RecentReviewsCarousel'
import Destinations from '@/components/home/Destinations'
import WebsiteReviewsCarousel from '@/components/reviews/WebsiteReviewsCarousel'
import FAQSection from '@/components/home/FAQSection'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { routing } from '@/i18n/routing'
import { getPublishedContentBlock } from '@/lib/published-content'
import {
  ReviewHeroCms,
  HomeFaqCms,
} from '@/interfaces/public-content.interface'
import {
  REVIEW_HERO_CONTENT_KEY,
  REVIEW_FAQ_CONTENT_KEY,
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
    namespace: 'ReviewsHero',
  })

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default async function ReviewsPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  const [reviewHero, reviewFaq] = await Promise.all([
    getPublishedContentBlock<ReviewHeroCms>(REVIEW_HERO_CONTENT_KEY, locale),
    getPublishedContentBlock<HomeFaqCms>(REVIEW_FAQ_CONTENT_KEY, locale),
  ])

  return (
    <main className='flex min-h-screen w-full flex-col bg-white pt-[122px]'>
      <ReviewHero />
      <ReviewsBenefits />
      <RecentReviewsCarousel />
      <Destinations
        title='Your next adventure is waiting for you!'
        description='Take a look to the most popular destinations'
      />
      <WebsiteReviewsCarousel cms={reviewHero} />
      <div className='pb-[40px] md:pb-[60px] lg:pb-[86px]'>
        <FAQSection variant='reviews' cms={reviewFaq} />
      </div>
    </main>
  )
}
