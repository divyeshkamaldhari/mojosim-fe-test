import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'

import logoIcon from '@/assets/images/logo-icon.png'
import PlasticIcon from '@/assets/icons/leaf.svg'
import WasteIcon from '@/assets/icons/thumbs.svg'
import TransportIcon from '@/assets/icons/truck.svg'

import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { resolveContentMediaUrl } from '@/lib/published-content'
import FallbackImage from './FallbackImage'
import { HomeEcoBannerCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

const CTA_CLASS =
  'bg-primary hover:bg-primary/90 text-white font-semibold text-[15px] leading-[100%] tracking-[0%] rounded-[10px] w-full max-w-[318px] py-[18px] px-[15px] transition-all cursor-pointer'

const DESC_CLASS =
  'font-normal text-base leading-[1.2] tracking-[0] text-center text-[#2C2D30] max-w-[625px] mb-5'

const FALLBACK_ICONS = [
  { src: PlasticIcon, alt: 'Plastic' },
  { src: WasteIcon, alt: 'Waste' },
  { src: TransportIcon, alt: 'Transport' },
] as const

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

function SustainabilityCta({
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

function usableEcoHighlights(
  raw: unknown
): { iconUrl: string; label: string }[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map(entry => {
      const x = entry as { iconUrl?: unknown; label?: unknown }
      const label = typeof x.label === 'string' ? x.label.trim() : ''
      if (!label) return null
      const iconUrl = typeof x.iconUrl === 'string' ? x.iconUrl : ''
      return { iconUrl, label }
    })
    .filter((x): x is { iconUrl: string; label: string } => x !== null)
}

export default function SustainabilitySection({
  cms = null,
}: Readonly<{
  /** Published `homeEcoBanner` block; missing or failed fetch uses translations + static assets. */
  cms?: HomeEcoBannerCms | null
}>) {
  const t = useTranslations('Sustainability')
  const cmsHeading = capitalizeFirstLetter(cms?.heading?.trim() ?? '')
  const cmsDescription = capitalizeFirstLetter(cms?.description?.trim() ?? '')

  const highlights = usableEcoHighlights(cms?.highlights)

  const logoResolved = cms?.media?.logoMarkUrl?.trim()
    ? resolveContentMediaUrl(cms.media.logoMarkUrl.trim())
    : ''
  const logoSrc = logoResolved.length > 0 ? logoResolved : logoIcon

  const useCmsHeading = hasVisibleRichText(cmsHeading)
  const useCmsDescription = hasVisibleRichText(cmsDescription)

  const featureRows =
    highlights.length > 0
      ? highlights.map((row, i) => {
          const fb = FALLBACK_ICONS[i % FALLBACK_ICONS.length]
          const resolved = row.iconUrl.trim()
            ? resolveContentMediaUrl(row.iconUrl.trim())
            : ''
          const icon =
            resolved.length > 0 ? (
              <FallbackImage
                src={resolved}
                fallbackSrc={fb.src}
                alt=''
                width={24}
                height={24}
                className='object-contain'
              />
            ) : (
              <Image src={fb.src} alt={fb.alt} width={24} height={24} />
            )
          return {
            key: `eco-hl-${i}`,
            icon,
            title: capitalizeFirstLetter(row.label),
          }
        })
      : [
          {
            key: 'fb-0',
            icon: <Image src={PlasticIcon} alt='' width={24} height={24} />,
            title: t('feature1'),
          },
          {
            key: 'fb-1',
            icon: <Image src={WasteIcon} alt='' width={24} height={24} />,
            title: t('feature2'),
          },
          {
            key: 'fb-2',
            icon: <Image src={TransportIcon} alt='' width={24} height={24} />,
            title: t('feature3'),
          },
        ]

  return (
    <section className='w-full bg-white pb-8 md:pb-14 lg:pb-20'>
      <div className='w-full max-w-[1335px] mx-auto px-5'>
        <div className='bg-gradient-to-r from-[#FFEAF2] to-[#FBE9E2] rounded-[12px] md:rounded-[16px] lg:rounded-[20px] pt-[24px] pb-[32px] md:pt-[40px] md:pb-[48px] lg:pt-[55px] lg:pb-[72px] px-5  text-center flex flex-col items-center relative'>
          <div className='absolute lg:h-[90px] lg:w-[90px] xl:h-[122px] xl:w-[122px] lg:right-[30px] md:top-[-24px] xl:right-[62px] xl:top-[-32px] hidden lg:block pointer-events-none'>
            <FallbackImage
              src={logoSrc}
              fallbackSrc={logoIcon}
              alt='MojoSim Logo Pattern'
              fill
              className='object-contain'
            />
          </div>

          {useCmsHeading ? (
            <div
              role='heading'
              aria-level={2}
              className='font-normal text-[20px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black max-w-[672px] mb-5 sustainability-cms-heading [&_p]:m-0 [&_p+p]:mt-2'
              dangerouslySetInnerHTML={{ __html: cmsHeading }}
            />
          ) : cmsHeading.length > 0 ? (
            <h2 className='font-normal text-[20px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black max-w-[672px] mb-5'>
              {cmsHeading}
            </h2>
          ) : (
            <h2 className='font-normal text-[20px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black max-w-[672px] mb-5'>
              {t('title')}
            </h2>
          )}

          {useCmsDescription ? (
            <div
              className={`${DESC_CLASS} sustainability-cms-desc [&_a]:underline [&_p]:m-0 [&_p+p]:mt-2`}
              dangerouslySetInnerHTML={{ __html: cmsDescription }}
            />
          ) : cmsDescription.length > 0 ? (
            <p className={DESC_CLASS}>{cmsDescription}</p>
          ) : (
            <p className={DESC_CLASS}>
              {t('description')}{' '}
              <Link
                href='/about'
                className='font-semibold text-[16px] leading-[100%] tracking-[0%] text-center underline text-[#2C2D30] transition-all hover:text-primary'
              >
                {t('learnMore')}
              </Link>
            </p>
          )}

          <div className='flex flex-wrap justify-center items-center gap-5 mb-6 z-10'>
            {featureRows.map((feature, idx) => (
              <React.Fragment key={feature.key}>
                <div className='flex items-center gap-4 font-normal text-[15px] leading-none tracking-[0] text-[#2C2D30] group'>
                  <div className=''>{feature.icon}</div>
                  {feature.title}
                </div>
                {idx < featureRows.length - 1 ? (
                  <div className='hidden lg:block w-[2px] h-8 bg-black/10 rounded-full' />
                ) : null}
              </React.Fragment>
            ))}
          </div>

          <SustainabilityCta
            label={capitalizeFirstLetter(cms?.cta?.label)}
            url={cms?.cta?.url}
            fallbackLabel={t('button')}
          />
        </div>
      </div>
    </section>
  )
}
