'use client'

import { DestinationsDataProvider } from '@/components/destinations/DestinationsDataProvider'

export default function DestinationsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return <DestinationsDataProvider>{children}</DestinationsDataProvider>
}
