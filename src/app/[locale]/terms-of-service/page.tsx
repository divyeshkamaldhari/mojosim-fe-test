import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import TermsOfServiceContent from '@/components/legal/TermsOfServiceContent'
import { routing } from '@/i18n/routing'
import { getPublishedContentBlock } from '@/lib/published-content'
import { TermsConditionsCms } from '@/interfaces/public-content.interface'
import { TERMS_CONDITIONS_CONTENT_KEY } from '@/constants/public-content'

// eslint-disable-next-line react-refresh/only-export-components
export async function generateMetadata({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>
}>): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({
    locale: locale as (typeof routing.locales)[number],
    namespace: 'LegalTerms',
  })
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default async function TermsOfServicePage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  const t = await getTranslations({
    locale: locale as (typeof routing.locales)[number],
    namespace: 'LegalTerms',
  })

  const terms = await getPublishedContentBlock<TermsConditionsCms>(
    TERMS_CONDITIONS_CONTENT_KEY,
    locale
  )

  return (
    <main className='min-h-screen w-full bg-white pt-[122px]'>
      <div className='w-full max-w-[1335px] mx-auto px-5 pt-10 md:pt-16'>
        <h1 className='text-center text-[32px] md:text-[42px] lg:text-[48px] font-normal leading-tight tracking-[-0.02em] text-black'>
          {t('title')}
        </h1>
      </div>
      <TermsOfServiceContent cmsHtml={terms?.content ?? null} />
    </main>
  )
}
