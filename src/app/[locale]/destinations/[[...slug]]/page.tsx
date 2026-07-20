import ConnectionAppsSection from '@/components/destinations/ConnectionAppsSection'
import DestinationAdvantagesSection from '@/components/destinations/DestinationAdvantagesSection'
import DestinationHero from '@/components/destinations/DestinationHero'
import EsimPricesTableSection from '@/components/destinations/EsimPricesTableSection'
import SupportBannerSection from '@/components/destinations/SupportBannerSection'
import TrustedTravelersSection from '@/components/destinations/TrustedTravelersSection'
import WhyChooseUsSection from '@/components/destinations/WhyChooseUsSection'
import FAQSection from '@/components/home/FAQSection'
import StepsSection from '@/components/home/StepsSection'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { Link, permanentRedirect, routing } from '@/i18n/routing'
import { getPublishedContentBlock } from '@/lib/published-content'
import {
  DestinationSupportBannerCms,
  DestinationWhyChooseUsCms,
  HomeFaqCms,
} from '@/interfaces/public-content.interface'
import {
  ABOUT_ESIM_FAQ_CONTENT_KEY,
  DESTINATION_FAQ_CONTENT_KEY,
  DESTINATION_SUPPORT_BANNER_CONTENT_KEY,
  DESTINATION_WHY_CHOOSE_US_CONTENT_KEY,
  HOW_ESIM_WORKS_FAQ_CONTENT_KEY,
  MOJOSIM_SERVICES_FAQ_CONTENT_KEY,
} from '@/constants/public-content'
import { dedupeLocalDestinationRows } from '@/utils/dedupeLocalDestinations'
import { parseDestinationsSlug } from '@/utils/destinationSlug'
import { API_CONFIG } from '@/config/api.config'
import {
  countryNameToSlug,
  slugifyDestinationName,
  REGION_URL_PREFIX,
} from '@/utils/destinationSlug'

type AvailableDestinationsPayload = Readonly<{
  success?: boolean
  data?: {
    local?: Array<{
      country_code?: string | null
      country_name?: string | null
    }>
    regional?: Array<{ region_name?: string | null }>
    global?: Array<{ region_name?: string | null }>
  }
}>

async function fetchAvailableDestinationsData(): Promise<
  AvailableDestinationsPayload['data'] | undefined
> {
  try {
    const res = await fetch(
      `${API_CONFIG.BASE_URL}/plans/destinations/available`,
      { next: { revalidate: 300 } }
    )
    if (!res.ok) return undefined
    const payload = (await res.json()) as AvailableDestinationsPayload
    const data = payload.data
    if (!data) return undefined
    return {
      ...data,
      local: dedupeLocalDestinationRows(
        Array.isArray(data.local) ? data.local : []
      ),
    }
  } catch {
    return undefined
  }
}

function normalizeCountryCodeForMatch(code: string): string {
  const u = code.trim().toUpperCase()
  return u === 'UK' ? 'GB' : u
}

function isValidDestinationSegment(
  slug: string | null | undefined,
  data: AvailableDestinationsPayload['data'] | undefined
): boolean {
  const raw = typeof slug === 'string' ? slug.trim() : ''
  if (!raw) return true

  const normalized = raw.toLowerCase()
  const rest = normalized.startsWith(REGION_URL_PREFIX)
    ? normalized.slice(REGION_URL_PREFIX.length)
    : normalized
  if (!rest) return false

  if (/^[a-z]{2}$/i.test(rest)) return true

  const target = slugifyDestinationName(rest.replaceAll('+', ' '))
  if (!target) return false

  if (!data) return true

  const local = Array.isArray(data.local) ? data.local : []
  for (const row of local) {
    const name = row?.country_name?.trim()
    if (!name) continue
    if (slugifyDestinationName(name) === target) return true
  }

  const regional = Array.isArray(data.regional) ? data.regional : []
  for (const row of regional) {
    const name = row?.region_name?.trim()
    if (!name) continue
    if (slugifyDestinationName(name) === target) return true
  }

  const global = Array.isArray(data.global) ? data.global : []
  for (const row of global) {
    const name = row?.region_name?.trim()
    if (!name) continue
    if (slugifyDestinationName(name) === target) return true
  }

  return false
}

/** Legacy or short URLs without `esim-` → canonical first segment (matches client link shape). */
function resolveCanonicalPrefixedFirstSegment(
  firstSegmentRaw: string,
  data: AvailableDestinationsPayload['data'] | undefined
): string | null {
  const trimmed = firstSegmentRaw.trim()
  if (!trimmed) return null

  let decoded = trimmed
  try {
    decoded = decodeURIComponent(trimmed)
  } catch {
    decoded = trimmed
  }
  decoded = decoded.replaceAll('+', ' ').trim()

  if (decoded.toLowerCase().startsWith(REGION_URL_PREFIX)) {
    return null
  }

  const local = Array.isArray(data?.local) ? data.local : []

  if (/^[a-zA-Z]{2}$/.test(decoded)) {
    const targetCode = normalizeCountryCodeForMatch(decoded)
    for (const row of local) {
      const code = row?.country_code?.trim()
      const name = row?.country_name?.trim()
      if (!code || !name) continue
      if (normalizeCountryCodeForMatch(code) === targetCode) {
        // Always slugify from the canonical country name coming from backend
        // (e.g. "United States" → "united-states"). UI can still display "USA".
        const slug = countryNameToSlug(name)
        return slug ? `${REGION_URL_PREFIX}${slug}` : null
      }
    }
    return null
  }

  const nameSlug = slugifyDestinationName(decoded)
  if (!nameSlug) return null
  return `${REGION_URL_PREFIX}${nameSlug}`
}

function searchParamsToQueryString(
  sp: Record<string, string | string[] | undefined>
): string {
  const qs = new URLSearchParams()
  for (const [key, value] of Object.entries(sp)) {
    if (typeof value === 'string') {
      if (value) qs.set(key, value)
    } else if (Array.isArray(value)) {
      for (const v of value) {
        if (v) qs.append(key, v)
      }
    }
  }
  const s = qs.toString()
  return s ? `?${s}` : ''
}

function titleCaseFromSlug(value: string): string {
  const cleaned = value.trim().replaceAll(/[-_]+/g, ' ').replaceAll(/\s+/g, ' ')
  if (!cleaned) return cleaned
  return cleaned.replaceAll(/\b\w/g, c => c.toUpperCase())
}

function getDestinationDisplayName(
  segment: string | null,
  data: AvailableDestinationsPayload['data'] | undefined
): string | null {
  if (!segment) return null
  const target = slugifyDestinationName(segment)

  if (data) {
    const local = Array.isArray(data.local) ? data.local : []
    for (const row of local) {
      if (
        row.country_name &&
        slugifyDestinationName(row.country_name) === target
      ) {
        return row.country_name
      }
    }
    const regional = Array.isArray(data.regional) ? data.regional : []
    for (const row of regional) {
      if (
        row.region_name &&
        slugifyDestinationName(row.region_name) === target
      ) {
        return row.region_name
      }
    }
    const global = Array.isArray(data.global) ? data.global : []
    for (const row of global) {
      if (
        row.region_name &&
        slugifyDestinationName(row.region_name) === target
      ) {
        return row.region_name
      }
    }
  }

  return titleCaseFromSlug(segment)
}

// eslint-disable-next-line react-refresh/only-export-components
export async function generateMetadata({
  params,
}: Readonly<{
  params: Promise<{ locale: string; slug?: string[] }>
}>): Promise<Metadata> {
  const { locale, slug } = await params
  const t = await getTranslations({
    locale: locale as (typeof routing.locales)[number],
    namespace: 'DestinationsMeta',
  })

  const route = parseDestinationsSlug(slug)
  const locationSlugRaw = route.countrySlug || route.regionName || ''
  const locationTitle = locationSlugRaw
    ? titleCaseFromSlug(locationSlugRaw)
    : null

  const planSlugRaw =
    route.packageSlug && route.days === null ? route.packageSlug : null
  const planTitle = planSlugRaw ? titleCaseFromSlug(planSlugRaw) : null
  const composedTitle = (() => {
    if (planTitle && locationTitle) return `${planTitle} - ${locationTitle}`
    if (locationTitle) return locationTitle
    return null
  })()

  return {
    title: composedTitle
      ? `${t('metaTitle')} - ${composedTitle}`
      : t('metaTitle'),
    description: t('metaDescription'),
  }
}

export default async function DestinationsPage({
  params,
  searchParams,
}: Readonly<{
  params: Promise<{ locale: string; slug?: string[] }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}>) {
  const { locale, slug } = await params
  const sp = await searchParams
  const route = parseDestinationsSlug(slug)
  const destinationSegment = route.countrySlug || route.regionName
  const availableData = await fetchAvailableDestinationsData()
  if (!isValidDestinationSegment(destinationSegment, availableData)) {
    notFound()
  }

  const slugArr = Array.isArray(slug) ? slug : []
  const firstSegRaw = typeof slugArr[0] === 'string' ? slugArr[0].trim() : ''
  const extraSegs = slugArr
    .slice(1)
    .filter((s): s is string => typeof s === 'string' && s.length > 0)
  const extraPath = extraSegs.length > 0 ? `/${extraSegs.join('/')}` : ''
  const qs = searchParamsToQueryString(sp)

  if (firstSegRaw) {
    const canonicalFirst = resolveCanonicalPrefixedFirstSegment(
      firstSegRaw,
      availableData
    )
    if (canonicalFirst && canonicalFirst !== firstSegRaw.trim().toLowerCase()) {
      permanentRedirect({
        href: `/destinations/${canonicalFirst}${extraPath}${qs}`,
        locale: locale as (typeof routing.locales)[number],
      })
    }
  }

  const [
    aboutEsimFaq,
    howEsimWorksFaq,
    mojosimServicesFaq,
    destinationFaq,
    destinationWhyChooseUsCms,
    destinationSupportBannerCms,
    navT,
  ] = await Promise.all([
    getPublishedContentBlock<HomeFaqCms>(ABOUT_ESIM_FAQ_CONTENT_KEY, locale),
    getPublishedContentBlock<HomeFaqCms>(
      HOW_ESIM_WORKS_FAQ_CONTENT_KEY,
      locale
    ),
    getPublishedContentBlock<HomeFaqCms>(
      MOJOSIM_SERVICES_FAQ_CONTENT_KEY,
      locale
    ),
    getPublishedContentBlock<HomeFaqCms>(DESTINATION_FAQ_CONTENT_KEY, locale),
    getPublishedContentBlock<DestinationWhyChooseUsCms>(
      DESTINATION_WHY_CHOOSE_US_CONTENT_KEY,
      locale
    ),
    getPublishedContentBlock<DestinationSupportBannerCms>(
      DESTINATION_SUPPORT_BANNER_CONTENT_KEY,
      locale
    ),
    getTranslations('Navbar'),
  ])

  const destinationDisplayName = getDestinationDisplayName(
    destinationSegment,
    availableData
  )
  const planDisplayName = route.packageSlug
    ? titleCaseFromSlug(route.packageSlug)
    : null

  return (
    <div className='flex min-h-screen w-full flex-col bg-white pt-[122px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5 py-[26px]'>
        <nav className='flex items-center gap-2 font-normal text-[15px] leading-[100%] tracking-[0px]'>
          <Link href='/' className='text-black hover:text-gray-600 transition'>
            {navT('home')}
          </Link>

          <span className='text-[#8C8C8C]'>/</span>

          {!destinationDisplayName ? (
            <span className='text-[#747474] font-medium'>
              {navT('destinations')}
            </span>
          ) : (
            <>
              <Link
                href='/destinations'
                className='text-black font-medium hover:text-gray-600 transition'
              >
                {navT('destinations')}
              </Link>
              <span className='text-[#8C8C8C]'>/</span>
              {!planDisplayName ? (
                <span className='text-[#747474]'>{destinationDisplayName}</span>
              ) : (
                <>
                  <Link
                    href={`/destinations/${firstSegRaw}`}
                    className='text-black font-medium hover:text-gray-600 transition'
                  >
                    {destinationDisplayName}
                  </Link>
                  <span className='text-[#8C8C8C]'>/</span>
                  <span className='text-[#747474]'>{planDisplayName}</span>
                </>
              )}
            </>
          )}
        </nav>
      </div>
      <DestinationHero />
      <ConnectionAppsSection />
      <StepsSection translationNamespace='PlansSteps' />
      <DestinationAdvantagesSection />
      <WhyChooseUsSection cms={destinationWhyChooseUsCms} />
      <TrustedTravelersSection />
      <EsimPricesTableSection />
      <FAQSection
        variant='destinations'
        destinationTabsCms={{
          destinationFaq: destinationFaq,
          aboutEsim: aboutEsimFaq,
          howEsimWorks: howEsimWorksFaq,
          mojosimServices: mojosimServicesFaq,
        }}
      />
      <SupportBannerSection cms={destinationSupportBannerCms} />
    </div>
  )
}
