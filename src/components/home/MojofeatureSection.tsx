import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'

import MobileAppIcon from '@/assets/icons/mobile-with-app.svg'
import MoneyBagIcon from '@/assets/icons/money-bag.svg'
import TelephoneIcon from '@/assets/icons/telephone.svg'
import SupportIcon from '@/assets/icons/girl-with-microphone.svg'
import MoneyBackIcon from '@/assets/icons/money-back.svg'
import EarthIcon from '@/assets/icons/earth.svg'

import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { resolveContentMediaUrl } from '@/lib/published-content'
import FallbackImage from './FallbackImage'
import { HomeBenefitsGridCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

const TITLE_CLASS =
  'font-semibold text-[18px] md:text-[20px] leading-none tracking-[0] text-center text-[#2C2D30] mb-1.5'

const DESC_CLASS =
  'font-normal text-[14px] md:text-base leading-[1.2] tracking-[0] text-center text-[#2C2D30] w-full max-w-[360px]'

const CTA_CLASS =
  'mt-10 lg:mt-14 bg-primary hover:bg-primary/90 text-white font-semibold p-[12px] md:p-[15px] w-full max-w-[318px] rounded-[10px] text-[16px] transition-all cursor-pointer'

const FALLBACK_ICONS = [
  { src: MobileAppIcon, alt: 'Mobile App', w: 80, h: 80 },
  { src: MoneyBagIcon, alt: 'Money Bag', w: 80, h: 80 },
  { src: TelephoneIcon, alt: 'Telephone', w: 80, h: 80 },
  { src: SupportIcon, alt: 'Support', w: 80, h: 80 },
  { src: MoneyBackIcon, alt: 'Money Back', w: 80, h: 80 },
  { src: EarthIcon, alt: 'Earth', w: 80, h: 80 },
] as const

function renderMojofeatureSectionHighlight(chunks: React.ReactNode) {
  return <span className='text-black font-semibold'>{chunks}</span>
}

function isSafeCtaUrl(raw: string): boolean {
  const value = raw.trim()
  if (!value) return false
  if (value.startsWith('/') || value.startsWith('#')) return true
  try {
    const parsed = new URL(value)
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)
  } catch {
    return false
  }
}

function BenefitsCta({
  label,
  url,
  fallbackLabel,
}: Readonly<{
  label: string | undefined
  url: string | undefined
  fallbackLabel: string
}>) {
  const text =
    label !== undefined && label.trim().length > 0
      ? label.trim()
      : fallbackLabel
  const href = url?.trim() || '/destinations'

  if (isSafeCtaUrl(href)) {
    return (
      <Link
        href={href}
        className={`${CTA_CLASS} inline-block text-center no-underline`}
      >
        {text}
      </Link>
    )
  }
  return (
    <button type='button' className={CTA_CLASS}>
      {text}
    </button>
  )
}

const FEATURE_TITLE_KEYS = [
  'feature1.title',
  'feature2.title',
  'feature3.title',
  'feature4.title',
  'feature5.title',
  'feature6.title',
] as const

const FEATURE_DESC_KEYS = [
  'feature1.description',
  'feature2.description',
  'feature3.description',
  'feature4.description',
  'feature5.description',
  'feature6.description',
] as const

function fallbackFeatureTitle(
  t: ReturnType<typeof useTranslations<'Mojofeature'>>,
  index: number
): string {
  const key = FEATURE_TITLE_KEYS[Math.min(Math.max(index, 0), 5)]
  return t(key)
}

function fallbackFeatureDescription(
  t: ReturnType<typeof useTranslations<'Mojofeature'>>,
  index: number
): React.ReactNode {
  const key = FEATURE_DESC_KEYS[Math.min(Math.max(index, 0), 5)]
  return t.rich(key, {
    highlight: renderMojofeatureSectionHighlight,
  })
}

type FeatureRow = {
  key: string
  icon: React.ReactNode
  title: React.ReactNode
  description: React.ReactNode
}

export default function MojofeatureSection({
  cms = null,
}: Readonly<{
  /** Published `homeBenefitsGrid` block; missing or failed fetch uses translations + static icons. */
  cms?: HomeBenefitsGridCms | null
}>) {
  const t = useTranslations('Mojofeature')
  const cmsHeading = capitalizeFirstLetter(cms?.heading?.trim() ?? '')

  const rawItems = cms?.items
  const cmsSlice =
    Array.isArray(rawItems) && rawItems.length > 0 ? rawItems.slice(0, 6) : null

  const features: FeatureRow[] = cmsSlice
    ? cmsSlice.map((item, i) => {
        const fb = FALLBACK_ICONS[i % FALLBACK_ICONS.length]
        const resolved = item.iconUrl?.trim()
          ? resolveContentMediaUrl(item.iconUrl.trim())
          : ''
        const icon =
          resolved.length > 0 ? (
            <FallbackImage
              src={resolved}
              fallbackSrc={fb.src}
              alt=''
              width={fb.w}
              height={fb.h}
              className='object-contain'
            />
          ) : (
            <Image src={fb.src} alt={fb.alt} width={fb.w} height={fb.h} />
          )

        const titleHtml = capitalizeFirstLetter(item.title?.trim() ?? '')
        const title = hasVisibleRichText(titleHtml) ? (
          <h3
            className={`${TITLE_CLASS} mojofeature-cms-title [&_p]:m-0 [&_p+p]:mt-1`}
            dangerouslySetInnerHTML={{ __html: titleHtml }}
          />
        ) : titleHtml.length > 0 ? (
          <h3 className={TITLE_CLASS}>{titleHtml}</h3>
        ) : (
          <h3 className={TITLE_CLASS}>{fallbackFeatureTitle(t, i)}</h3>
        )

        const descHtml = capitalizeFirstLetter(item.description?.trim() ?? '')
        const description = hasVisibleRichText(descHtml) ? (
          <div
            className={`${DESC_CLASS} mojofeature-cms-desc [&_a]:underline [&_p]:m-0 [&_p+p]:mt-2`}
            dangerouslySetInnerHTML={{ __html: descHtml }}
          />
        ) : descHtml.length > 0 ? (
          <p className={DESC_CLASS}>{descHtml}</p>
        ) : (
          <div className={DESC_CLASS}>{fallbackFeatureDescription(t, i)}</div>
        )

        return {
          key: `benefit-cms-${i}`,
          icon,
          title,
          description,
        }
      })
    : FALLBACK_ICONS.map((fb, i) => ({
        key: `fallback-${i}`,
        icon: <Image src={fb.src} alt={fb.alt} width={fb.w} height={fb.h} />,
        title: <h3 className={TITLE_CLASS}>{fallbackFeatureTitle(t, i)}</h3>,
        description: (
          <div className={DESC_CLASS}>{fallbackFeatureDescription(t, i)}</div>
        ),
      }))

  const useCmsHeading = hasVisibleRichText(cmsHeading)

  return (
    <section className='w-full pb-14 md:pb-18 lg:pb-20'>
      <div className='max-w-[1335px] mx-auto  px-5 flex flex-col items-center'>
        {useCmsHeading ? (
          <h2
            className='font-normal max-w-[570px] text-[24px] md:text-[28px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black mojofeature-cms-heading [&_p]:m-0 [&_p+p]:mt-2'
            dangerouslySetInnerHTML={{ __html: cmsHeading }}
          />
        ) : cmsHeading.length > 0 ? (
          <h2 className='font-normal max-w-[570px] text-[24px] md:text-[28px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black'>
            {cmsHeading}
          </h2>
        ) : (
          <h2 className='font-normal max-w-[570px] text-[24px] md:text-[28px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black'>
            {t('title')}
          </h2>
        )}

        <div className='mt-[32px] md:mt-[44px] lg:mt-[68px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10 md:gap-y-12 lg:gap-y-20 w-full'>
          {features.map(feature => (
            <div
              key={feature.key}
              className='flex flex-col items-center text-center group'
            >
              <div className='ms-feature-icon-img mb-5 flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3'>
                {feature.icon}
              </div>
              {feature.title}
              {feature.description}
            </div>
          ))}
        </div>

        <BenefitsCta
          label={capitalizeFirstLetter(cms?.cta?.label)}
          url={cms?.cta?.url}
          fallbackLabel={t('button')}
        />
      </div>
    </section>
  )
}
