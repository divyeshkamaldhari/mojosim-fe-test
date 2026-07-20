import localFont from 'next/font/local'
import { Geist, Geist_Mono, Outfit } from 'next/font/google'

export const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

export const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

// Outfit is a premium geometric sans font that closely matches the style of "Lota Grotesque Alt 3"
export const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
})
export const lotaGrotesque = localFont({
  src: [
    {
      path: '../../../public/fonts/LotaGrotesqueAlt3-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../../public/fonts/LotaGrotesqueAlt3-SemiBold.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../../../public/fonts/LotaGrotesqueAlt3-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-lota',
  display: 'swap',
})
