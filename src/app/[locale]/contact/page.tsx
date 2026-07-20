import ContactHero from '@/components/contact/ContactHero'
import ContactForm from '@/components/contact/ContactForm'
import ContactMethods from '@/components/contact/ContactMethods'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { routing } from '@/i18n/routing'
import { getPublishedContentBlock } from '@/lib/published-content'
import {
  ContactHeroCms,
  ContactWayCms,
} from '@/interfaces/public-content.interface'
import {
  CONTACT_HERO_CONTENT_KEY,
  CONTACT_WAY_CONTENT_KEY,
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
    namespace: 'ContactHero',
  })

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default async function ContactPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  const [contactHeroCms, contactWayCms] = await Promise.all([
    getPublishedContentBlock<ContactHeroCms>(CONTACT_HERO_CONTENT_KEY, locale),
    getPublishedContentBlock<ContactWayCms>(CONTACT_WAY_CONTENT_KEY, locale),
  ])

  return (
    <main className='flex min-h-screen w-full flex-col bg-white pt-[122px]'>
      <ContactHero cms={contactHeroCms} />
      <ContactMethods cms={contactWayCms} />
      <ContactForm />
    </main>
  )
}
