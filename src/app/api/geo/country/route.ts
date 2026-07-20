import { NextResponse } from 'next/server'

import { normalizeProviderCountryCode } from '@/utils/providerCountryCode'

const GEO_HEADER_NAMES = [
  'x-vercel-ip-country',
  'cf-ipcountry',
  'cloudfront-viewer-country',
  'x-country-code',
] as const

function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return request.headers.get('x-real-ip')?.trim() ?? null
}

function isPrivateOrLocalIp(ip: string): boolean {
  if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost') return true
  if (
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('172.')
  ) {
    return true
  }
  if (ip.startsWith('fe80:') || ip.startsWith('fc') || ip.startsWith('fd')) {
    return true
  }
  return false
}

async function lookupCountryFromPublicIp(ip: string): Promise<string | null> {
  if (isPrivateOrLocalIp(ip)) return null

  try {
    const res = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,countryCode`,
      { next: { revalidate: 86_400 } }
    )
    if (!res.ok) return null
    const payload = (await res.json()) as {
      status?: string
      countryCode?: string
    }
    if (payload.status !== 'success') return null
    return normalizeProviderCountryCode(payload.countryCode)
  } catch {
    return null
  }
}

export async function GET(request: Request): Promise<NextResponse> {
  const devOverride = process.env.DEV_GEO_COUNTRY_CODE?.trim()
  if (process.env.NODE_ENV === 'development' && devOverride) {
    const code = normalizeProviderCountryCode(devOverride)
    if (code) {
      return NextResponse.json({
        success: true,
        data: { country_code: code, source: 'dev_override' },
      })
    }
  }

  for (const headerName of GEO_HEADER_NAMES) {
    const code = normalizeProviderCountryCode(request.headers.get(headerName))
    if (code) {
      return NextResponse.json({
        success: true,
        data: { country_code: code, source: headerName },
      })
    }
  }

  const clientIp = getClientIp(request)
  if (clientIp) {
    const fromIp = await lookupCountryFromPublicIp(clientIp)
    if (fromIp) {
      return NextResponse.json({
        success: true,
        data: { country_code: fromIp, source: 'ip_lookup' },
      })
    }
  }

  return NextResponse.json({
    success: true,
    data: { country_code: null, source: 'none' },
  })
}
