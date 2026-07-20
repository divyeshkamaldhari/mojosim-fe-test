import FAQTabsSection from '@/components/faq/FAQTabsSection'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { routing } from '@/i18n/routing'

// eslint-disable-next-line react-refresh/only-export-components
export async function generateMetadata({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>
}>): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({
    locale: locale as (typeof routing.locales)[number],
    namespace: 'FAQPage',
  })

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default function FAQPage() {
  return (
    <main className='flex min-h-screen w-full flex-col bg-white pt-[122px] pb-[40px] md:pb-[60px] lg:pb-[86px]'>
      <div className='pt-8 md:pt-10 lg:pt-12'>
        <FAQTabsSection />
      </div>
    </main>
  )
}
