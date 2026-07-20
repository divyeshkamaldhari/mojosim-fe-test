import { StoreProvider } from '@/components/shared/StoreProvider'
import MuiThemeProvider from '@/components/shared/MuiThemeProvider'
import { AvailableDestinationsProvider } from '@/components/shared/AvailableDestinationsProvider'
import { ResolvedCountryProvider } from '@/components/shared/ResolvedCountryProvider'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import '@/app/globals.css'
import { geistSans, geistMono, outfit, lotaGrotesque } from '@/app/lib/fonts'

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const messages = await getMessages()
  return (
    <html lang='en' suppressHydrationWarning>
      <body
        className={`${outfit.variable} ${geistSans.variable} ${geistMono.variable} ${lotaGrotesque.variable} antialiased font-sans`}
      >
        <NextIntlClientProvider messages={messages}>
          <StoreProvider>
            <AppRouterCacheProvider>
              <MuiThemeProvider>
                <AvailableDestinationsProvider>
                  <ResolvedCountryProvider>{children}</ResolvedCountryProvider>
                </AvailableDestinationsProvider>
              </MuiThemeProvider>
            </AppRouterCacheProvider>
          </StoreProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
