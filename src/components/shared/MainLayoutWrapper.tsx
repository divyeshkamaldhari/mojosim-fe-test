'use client'

import React from 'react'
import { usePathname } from '@/i18n/routing'
import Navbar from './Navbar'
import Footer from './Footer'
import { GlobalFooterCms } from '@/interfaces/public-content.interface'

const AUTH_PATHS = [
  '/login',
  '/register',
  '/verify-email',
  '/forgot-password',
  '/reset-password',
]

const CHECKOUT_PATHS = ['/checkout', '/checkout/success', '/checkout/failed']

export default function MainLayoutWrapper({
  children,
  footerCms = null,
}: Readonly<{
  children: React.ReactNode
  footerCms?: GlobalFooterCms | null
}>) {
  const pathname = usePathname()

  // pathname from next-intl strips the locale prefix automatically
  const isAuthPage = AUTH_PATHS.some(
    p => pathname === p || pathname.startsWith(p + '/')
  )

  const isCheckoutPage = CHECKOUT_PATHS.some(
    p => pathname === p || pathname.startsWith(p + '/')
  )

  // The dashboard is a self-contained customer console — the marketing footer
  // (App Store CTAs, destination links, etc.) doesn't belong on logged-in pages.
  const isDashboardPage =
    pathname === '/dashboard' || pathname.startsWith('/dashboard/')

  const showSiteChrome = !isAuthPage && !isCheckoutPage

  return (
    <>
      {showSiteChrome ? <Navbar /> : null}
      {children}
      {showSiteChrome && !isDashboardPage ? <Footer cms={footerCms} /> : null}
    </>
  )
}
