'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'

import logoIcon from '@/assets/images/logo-icon.png'
import boyAndGirlImg from '@/assets/images/boy-and-girl.png'
import { Link } from '@/i18n/routing'
import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { isSafeLinkUrl } from '@/lib/rich-text-security'
import { resolveContentMediaUrl } from '@/lib/published-content'
import { DestinationSupportBannerCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

const CTA_BUTTON_CLASS =
  'mt-[15px] inline-flex items-center justify-center rounded-[10px] bg-[#00B093] hover:bg-[#008a74] font-semibold text-[15px] leading-[1.2] tracking-normal w-full max-w-[226px] py-[17px] px-[15px] text-white transition-colors'

function isValidDestinationSupportBannerCms(
  cms: DestinationSupportBannerCms | null | undefined
): cms is DestinationSupportBannerCms {
  if (!cms || typeof cms !== 'object') return false
  if (typeof cms.title !== 'string' || typeof cms.description !== 'string')
    return false
  if (!cms.cta || typeof cms.cta !== 'object') return false
  if (typeof cms.cta.label !== 'string' || typeof cms.cta.url !== 'string')
    return false
  if (!cms.media || typeof cms.media !== 'object') return false
  return typeof cms.media.illustrationUrl === 'string'
}

type Props = Readonly<{
  /** From `GET /api/v1/content/destinationSupportBanner?locale=` — only present when published. */
  cms?: DestinationSupportBannerCms | null
}>

function SupportCta({
  label,
  href,
  fallbackLabel,
}: Readonly<{
  label: string
  href: string
  fallbackLabel: string
}>) {
  const trimmedLabel = label.trim()
  const trimmedHref = href.trim()
  const displayLabel = trimmedLabel.length > 0 ? trimmedLabel : fallbackLabel

  if (trimmedHref.length > 0 && isSafeLinkUrl(trimmedHref)) {
    const isAppPath =
      trimmedHref.startsWith('/') && !trimmedHref.startsWith('//')

    if (isAppPath) {
      return (
        <Link href={trimmedHref} className={`${CTA_BUTTON_CLASS} no-underline`}>
          {displayLabel}
        </Link>
      )
    }

    return (
      <a
        href={trimmedHref}
        className={`${CTA_BUTTON_CLASS} no-underline`}
        {...(trimmedHref.startsWith('http')
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {})}
      >
        {displayLabel}
      </a>
    )
  }

  return (
    <button type='button' className={CTA_BUTTON_CLASS}>
      {displayLabel}
    </button>
  )
}

export default function SupportBannerSection({ cms = null }: Props) {
  const t = useTranslations('DestinationSupportBanner')
  const useDynamic = isValidDestinationSupportBannerCms(cms)

  if (useDynamic) {
    const illustrationResolved = cms.media.illustrationUrl.trim()
      ? resolveContentMediaUrl(cms.media.illustrationUrl.trim())
      : ''
    const illustrationSrc = illustrationResolved || boyAndGirlImg

    const title = capitalizeFirstLetter(cms.title)
    const description = capitalizeFirstLetter(cms.description)
    const ctaLabel = capitalizeFirstLetter(cms.cta.label)

    return (
      <section className='w-full py-[35px] md:py-[45px] lg:py-[90px]'>
        <div className='mx-auto w-full max-w-[1335px] px-5'>
          <div className='py-4 px-6 md:py-5 md:px-8 lg:py-6 lg:px-12 bg-gradient-to-r from-[#FFEAF2] to-[#FBE9E2] rounded-[12px] lg:rounded-[20px] relative'>
            <div className='absolute h-[122px] w-[122px] absolute right-[62px] top-[-32px] hidden lg:block pointer-events-none'>
              <Image
                src={logoIcon}
                alt={t('logoAlt')}
                className='object-contain'
                priority
              />
            </div>
            <div className='flex flex-col md:flex-row h-full items-center justify-between gap-10'>
              <div className='w-full max-w-[595px]'>
                {hasVisibleRichText(title) ? (
                  <h2
                    className='font-normal text-[24px] sm:text-[28px] md:text-[32px]  lg:text-[40px] leading-[1.2] tracking-[-0.02em] text-black mb-[10px] destination-support-cms-title [&_p]:m-0 [&_p+p]:mt-1'
                    dangerouslySetInnerHTML={{ __html: title }}
                  />
                ) : (
                  <h2 className='font-normal text-[24px] sm:text-[28px] md:text-[32px]  lg:text-[40px] leading-[1.2] tracking-[-0.02em] text-black mb-[10px]'>
                    {title || t('title')}
                  </h2>
                )}
                {hasVisibleRichText(description) ? (
                  <div
                    className='font-normal text-[16px] leading-[1.2] tracking-normal text-[#2C2D30] destination-support-cms-description [&_p]:m-0 [&_p+p]:mt-2'
                    dangerouslySetInnerHTML={{ __html: description }}
                  />
                ) : (
                  <p className='font-normal text-[16px] leading-[1.2] tracking-normal text-[#2C2D30]'>
                    {description || t('subtitle')}
                  </p>
                )}

                <SupportCta
                  label={ctaLabel}
                  href={cms.cta.url}
                  fallbackLabel={t('cta')}
                />
              </div>

              <div className='relative flex h-full flex-1 items-center md:pl-14'>
                <div className='relative h-[240px] md:h-[340px] w-[260px] md:w-[348px]'>
                  <Image
                    src={illustrationSrc}
                    alt={t('imageAlt')}
                    fill
                    className='object-contain object-right'
                    sizes='420px'
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className='w-full py-[35px] md:py-[45px] lg:py-[90px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='py-4 px-6 md:py-5 md:px-8 lg:py-6 lg:px-12 bg-gradient-to-r from-[#FFEAF2] to-[#FBE9E2] rounded-[12px] lg:rounded-[20px] relative'>
          <div className='absolute h-[122px] w-[122px] absolute right-[62px] top-[-32px] hidden lg:block pointer-events-none'>
            <Image
              src={logoIcon}
              alt={t('logoAlt')}
              className='object-contain'
              priority
            />
          </div>
          <div className='flex flex-col md:flex-row h-full items-center justify-between gap-10'>
            <div className='w-full max-w-[595px]'>
              <h2 className='font-normal text-[24px] sm:text-[28px] md:text-[32px]  lg:text-[40px] leading-[1.2] tracking-[-0.02em] text-black mb-[10px]'>
                {t('title')}
              </h2>
              <p className='font-normal text-[16px] leading-[1.2] tracking-normal text-[#2C2D30]'>
                {t('subtitle')}
              </p>

              <Link
                href='/contact'
                className={`${CTA_BUTTON_CLASS} no-underline`}
              >
                {t('cta')}
              </Link>
            </div>

            <div className='relative flex h-full flex-1 items-center md:pl-14'>
              <div className='relative h-[240px] md:h-[340px] w-[260px] md:w-[348px]'>
                <Image
                  src={boyAndGirlImg}
                  alt={t('imageAlt')}
                  fill
                  className='object-contain object-right'
                  sizes='420px'
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
