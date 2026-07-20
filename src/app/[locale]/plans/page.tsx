import PlansHero from '@/components/plans/PlansHero'
// import TrustpilotReview from '@/components/plan/TrustpilotReview'
import FeaturesSection from '@/components/plan/FeaturesSection'
import PlansComparison from '@/components/plan/PlansComparison'
import PlanComparisonTable from '@/components/plan/PlanComparisonTable'
import AlwaysOnHighlight from '@/components/plan/AlwaysOnHighlight'
import CoverageHighlight from '@/components/plan/CoverageHighlight'
import StepsSection from '@/components/home/StepsSection'
import FAQSection from '@/components/home/FAQSection'
import NewsletterSection from '@/components/plan/NewsletterSection'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { routing } from '@/i18n/routing'
import { getPublishedContentBlock } from '@/lib/published-content'
import { HomeFaqCms } from '@/interfaces/public-content.interface'
import {
  ABOUT_ESIM_FAQ_CONTENT_KEY,
  HOW_ESIM_WORKS_FAQ_CONTENT_KEY,
  MOJOSIM_SERVICES_FAQ_CONTENT_KEY,
  PLAN_FAQ_CONTENT_KEY,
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
    namespace: 'PlansHero',
  })

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default async function PlansPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  const [aboutEsimFaq, howEsimWorksFaq, mojosimServicesFaq, planFaq] =
    await Promise.all([
      getPublishedContentBlock<HomeFaqCms>(ABOUT_ESIM_FAQ_CONTENT_KEY, locale),
      getPublishedContentBlock<HomeFaqCms>(
        HOW_ESIM_WORKS_FAQ_CONTENT_KEY,
        locale
      ),
      getPublishedContentBlock<HomeFaqCms>(
        MOJOSIM_SERVICES_FAQ_CONTENT_KEY,
        locale
      ),
      getPublishedContentBlock<HomeFaqCms>(PLAN_FAQ_CONTENT_KEY, locale),
    ])

  return (
    <div className='flex min-h-screen w-full flex-col bg-white pt-[122px]'>
      <PlansHero />
      {/* <TrustpilotReview /> */}
      <FeaturesSection />
      <PlansComparison />
      <PlanComparisonTable />
      <AlwaysOnHighlight />
      <CoverageHighlight />
      <StepsSection translationNamespace='PlansSteps' />
      <FAQSection
        variant='destinations'
        destinationTabsCms={{
          destinationFaq: planFaq,
          aboutEsim: aboutEsimFaq,
          howEsimWorks: howEsimWorksFaq,
          mojosimServices: mojosimServicesFaq,
        }}
      />
      <NewsletterSection />
    </div>
  )
}
