import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin()

const defaultApiUrl = 'http://localhost:4000/api/v1'
const apiUrl = process.env.NEXT_PUBLIC_API_URL || defaultApiUrl

let apiHostname: string | undefined
try {
  apiHostname = new URL(apiUrl).hostname
} catch {
  apiHostname = undefined
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn-revamp.airalo.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.airalo.com',
        pathname: '/**',
      },
      ...(apiHostname
        ? [
            {
              protocol: apiUrl.startsWith('https') ? 'https' : 'http',
              hostname: apiHostname,
              pathname: '/**',
            } as const,
          ]
        : []),
    ],
  },
}

export default withNextIntl(nextConfig)
