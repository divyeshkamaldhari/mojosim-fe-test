import MainLayoutWrapper from '@/components/shared/MainLayoutWrapper'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { getPublishedContentBlock } from '@/lib/published-content'
import { GlobalFooterCms } from '@/interfaces/public-content.interface'
import { GLOBAL_FOOTER_CONTENT_KEY } from '@/constants/public-content'

// eslint-disable-next-line react-refresh/only-export-components
export async function generateMetadata({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  const t = await getTranslations({
    locale: locale as (typeof routing.locales)[number],
    namespace: 'HomePage',
  })
  return {
    title: t('title'),
  }
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound()
  }

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages()
  const footerCms = await getPublishedContentBlock<GlobalFooterCms>(
    GLOBAL_FOOTER_CONTENT_KEY,
    locale
  )

  return (
    <NextIntlClientProvider messages={messages}>
      <MainLayoutWrapper footerCms={footerCms}>{children}</MainLayoutWrapper>
    </NextIntlClientProvider>
  )
}
