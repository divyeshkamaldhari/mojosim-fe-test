import { useTranslations } from 'next-intl'
import Image from 'next/image'
import React from 'react'
import { Link } from '@/i18n/routing'

import girlImg from '@/assets/images/girl.png'
import whiteManImg from '@/assets/images/white-man.png'
import WorldIcon from '@/assets/icons/world.svg'
import CancelIcon from '@/assets/icons/cancel.svg'
import EasyToUseIcon from '@/assets/icons/easy-to-use.svg'
import SmileEmojiIcon from '@/assets/icons/smile-emoji.svg'
import SettingIcon from '@/assets/icons/setting.svg'

import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { resolveContentMediaUrl } from '@/lib/published-content'
import { isSafeLinkUrl, sanitizeEditorHtml } from '@/app/lib/rich-text-security'
import FallbackImage from './FallbackImage'
import {
  HomeFeaturedPromoCardOneCms,
  HomeFeaturedPromoCardTwoCms,
  HomePromoHighlightCms,
} from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

const PROMO_BTN_CLASS =
  'inline-block align-top cursor-pointer bg-[#FF004D] hover:bg-[#E60045] text-white font-semibold text-[15px] leading-none tracking-[0] rounded-[10px] py-[10px] md:py-[14px] px-6 transition-all'

function usablePromoHighlights(raw: unknown): HomePromoHighlightCms[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map(entry => {
      const x = entry as { iconUrl?: unknown; label?: unknown }
      const label = typeof x.label === 'string' ? x.label.trim() : ''
      if (!label) return null
      const iconUrl = typeof x.iconUrl === 'string' ? x.iconUrl : ''
      return { iconUrl, label }
    })
    .filter((x): x is HomePromoHighlightCms => x !== null)
}

function renderEsimInfoSectionHighlight(chunks: React.ReactNode) {
  return <span className='text-black font-semibold'>{chunks}</span>
}

function PromoCta({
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

  if (isSafeLinkUrl(href)) {
    return (
      <Link href={href} className={PROMO_BTN_CLASS}>
        {text}
      </Link>
    )
  }
  return (
    <button type='button' className={PROMO_BTN_CLASS}>
      {text}
    </button>
  )
}

function CmsHighlightIcon({
  iconUrl,
  fallbackIcon,
}: Readonly<{ iconUrl: string; fallbackIcon: typeof WorldIcon }>) {
  const src = iconUrl.trim() ? resolveContentMediaUrl(iconUrl.trim()) : ''
  if (!src) {
    return <Image src={fallbackIcon} alt='' width={16} height={16} />
  }
  return (
    <FallbackImage
      src={src}
      fallbackSrc={fallbackIcon}
      alt=''
      width={16}
      height={16}
      className='shrink-0 object-contain'
    />
  )
}

type EsimInfoSectionProps = Readonly<{
  cmsOne?: HomeFeaturedPromoCardOneCms | null
  cmsTwo?: HomeFeaturedPromoCardTwoCms | null
}>

export default function EsimInfoSection({
  cmsOne = null,
  cmsTwo = null,
}: EsimInfoSectionProps) {
  const t = useTranslations('EsimInfo')

  const leftHighlights = usablePromoHighlights(cmsOne?.highlights)
  const rightHighlights = usablePromoHighlights(cmsTwo?.highlights)
  const leftHighlightFallbackIcons = [WorldIcon, CancelIcon] as const
  const rightHighlightFallbackIcons = [
    EasyToUseIcon,
    SmileEmojiIcon,
    SettingIcon,
  ] as const

  /**
   * `cmsOne/cmsTwo` come from `getPublishedContentBlock` so values are already published-only.
   * Keep field-level fallbacks to preserve legacy UX for partial content.
   */
  const leftTitleText = capitalizeFirstLetter(cmsOne?.title?.trim() ?? '')
  const leftSubtitleText = capitalizeFirstLetter(cmsOne?.subtitle?.trim() ?? '')
  const leftDescriptionText = capitalizeFirstLetter(
    cmsOne?.description?.trim() ?? ''
  )
  const useLeftTitle = hasVisibleRichText(leftTitleText)
  const useLeftSubtitle = hasVisibleRichText(leftSubtitleText)
  const useLeftDescription = hasVisibleRichText(leftDescriptionText)
  const showLeftBrandRow = true
  const hasLeftCms = cmsOne !== null

  const leftMediaResolved = cmsOne?.media?.cardImageUrl?.trim()
    ? resolveContentMediaUrl(cmsOne.media.cardImageUrl.trim())
    : ''
  const leftImageSrc =
    leftMediaResolved.length > 0 ? leftMediaResolved : whiteManImg

  const rightTitleText = capitalizeFirstLetter(cmsTwo?.title?.trim() ?? '')
  const rightDescriptionText = capitalizeFirstLetter(
    cmsTwo?.description?.trim() ?? ''
  )
  const useRightTitle = hasVisibleRichText(rightTitleText)
  const useRightDescription = hasVisibleRichText(rightDescriptionText)
  const hasRightCms = cmsTwo !== null

  const rightMediaResolved = cmsTwo?.media?.cardImageUrl?.trim()
    ? resolveContentMediaUrl(cmsTwo.media.cardImageUrl.trim())
    : ''
  const rightImageSrc =
    rightMediaResolved.length > 0 ? rightMediaResolved : girlImg

  return (
    <section className='w-full bg-white '>
      <div className='max-w-[1335px] mx-auto  px-5 grid grid-cols-1 md:grid-cols-2 gap-[24px] md:gap-[24px] lg:gap-[30px]'>
        {/* Left Card: mojoSim Plans */}
        <div className='ms-two-cols-image1 relative pl-[16px] md:pl-[20px] lg:pl-[30px] xl:pl-[49px] pt-[24px] lg:pt-[45px] pr-[22px] pb-[150px] md:pb-[100px] lg:pb-[45px] bg-[#E7F5FA] rounded-[20px]   flex flex-col justify-between group cursor-pointer transition-all duration-700'>
          <div className='max-w-full md:max-w-[335px] relative z-10 flex flex-col'>
            {showLeftBrandRow ? (
              <div className='mb-[14px] flex items-center font-medium text-[16px] md:text-[20px] lg:text-[20px] tracking-[-0.02em] text-black'>
                <span className='text-gray-900'>{t('leftCard.brand')}</span>
                <span className='text-secondary ml-2'>
                  {t('leftCard.brandSuffix')}
                </span>
              </div>
            ) : null}
            {useLeftSubtitle ? (
              <h3
                className='font-normal text-[16px] md:text-[18px] lg:text-[20px] leading-none tracking-[-0.02em] text-black mb-4 [&_p]:m-0 [&_p+p]:mt-1'
                dangerouslySetInnerHTML={{
                  __html: sanitizeEditorHtml(leftSubtitleText),
                }}
              />
            ) : leftSubtitleText.length > 0 ? (
              <h3 className='font-normal text-[16px] md:text-[18px] lg:text-[20px] leading-none tracking-[-0.02em] text-black mb-4'>
                {leftSubtitleText}
              </h3>
            ) : (
              <h3 className='font-normal text-[16px] md:text-[18px] lg:text-[20px] leading-none tracking-[-0.02em] text-black mb-4'>
                {t('leftCard.subtitle')}
              </h3>
            )}
            {useLeftTitle ? (
              <h2
                className='font-normal text-[26px] md:text-[28px] lg:text-[34px] leading-none tracking-[-0.02em] text-black mb-2 [&_p]:m-0 [&_p+p]:mt-1'
                dangerouslySetInnerHTML={{
                  __html: sanitizeEditorHtml(leftTitleText),
                }}
              />
            ) : leftTitleText.length > 0 ? (
              <h2 className='font-normal text-[26px] md:text-[28px] lg:text-[34px] leading-none tracking-[-0.02em] text-black mb-2'>
                {leftTitleText}
              </h2>
            ) : (
              <h2 className='font-normal text-[26px] md:text-[28px] lg:text-[34px] leading-none tracking-[-0.02em] text-black mb-2'>
                {t('leftCard.title')}
              </h2>
            )}

            {useLeftDescription ? (
              <div
                className='font-normal text-[14px] md:text-base leading-[22px] tracking-[0] text-[#2C2D30] esim-cms-left-desc [&_p]:m-0 [&_p+p]:mt-2'
                dangerouslySetInnerHTML={{
                  __html: sanitizeEditorHtml(leftDescriptionText),
                }}
              />
            ) : leftDescriptionText.length > 0 ? (
              <p className='font-normal text-[14px] md:text-base leading-[22px] tracking-[0] text-[#2C2D30]'>
                {leftDescriptionText}
              </p>
            ) : (
              <p className='font-normal text-[14px] md:text-base leading-[22px] tracking-[0] text-[#2C2D30]'>
                {t.rich('leftCard.description', {
                  highlight: renderEsimInfoSectionHighlight,
                })}
              </p>
            )}

            <div className={hasLeftCms ? 'mt-5' : 'mt-3'}>
              <PromoCta
                label={capitalizeFirstLetter(cmsOne?.cta?.label)}
                url={cmsOne?.cta?.url}
                fallbackLabel={t('leftCard.button')}
              />

              <div
                className={`flex flex-col justify-start items-start gap-[10px] ${
                  hasLeftCms ? 'mt-6' : 'mt-5'
                }`}
              >
                {leftHighlights.length > 0
                  ? leftHighlights.map((row, i) => (
                      <div
                        key={`left-hl-${i}-${row.label.slice(0, 24)}`}
                        className='flex items-center gap-1.5 font-normal text-[15px] leading-none tracking-[0] text-[#2C2D30]'
                      >
                        <div className='flex items-center justify-center'>
                          <CmsHighlightIcon
                            iconUrl={row.iconUrl}
                            fallbackIcon={
                              leftHighlightFallbackIcons[
                                i % leftHighlightFallbackIcons.length
                              ]
                            }
                          />
                        </div>
                        {capitalizeFirstLetter(row.label)}
                      </div>
                    ))
                  : null}
                {leftHighlights.length === 0 ? (
                  <>
                    <div className='flex items-center gap-1.5 font-normal text-[15px] leading-none tracking-[0] text-[#2C2D30]'>
                      <Image src={WorldIcon} alt='' width={16} height={16} />
                      {t('leftCard.destinations')}
                    </div>
                    <div className='flex items-center gap-1.5 font-normal text-[15px] leading-none tracking-[0] text-[#2C2D30]'>
                      <Image src={CancelIcon} alt='' width={16} height={16} />
                      {t('leftCard.cancel')}
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          {/* Man Image */}
          <div className='absolute right-0 max-w-[140px] lg:max-w-[180px] xl:max-w-[238px] bottom-[-20px] w-[65%] h-[90%] pointer-events-none z-0 transition-transform duration-700 group-hover:scale-105'>
            <FallbackImage
              src={leftImageSrc}
              fallbackSrc={whiteManImg}
              alt='Man with suitcase'
              fill
              className='object-contain object-bottom'
              priority
              quality={100}
            />
          </div>
        </div>

        {/* Right Card: What is an eSIM? */}
        <div className='ms-two-cols-image2 relative pl-[16px] md:pl-[20px] lg:pl-[30px] xl:pl-[49px] pt-[24px] lg:pt-[45px] pr-[22px] pb-[80px] md:pb-[100px] lg:pb-[45px] bg-[#F4EDE2] rounded-[20px] overflow-hidden flex flex-col justify-between group cursor-pointer  transition-all duration-700'>
          <div className='max-w-full md:max-w-[260px] relative z-10 flex flex-col'>
            {useRightTitle ? (
              <h2
                className='font-normal text-[26px] md:text-[28px] lg:text-[34px] leading-none tracking-[-0.02em] text-black mb-2 [&_p]:m-0 [&_p+p]:mt-1'
                dangerouslySetInnerHTML={{
                  __html: sanitizeEditorHtml(rightTitleText),
                }}
              />
            ) : rightTitleText.length > 0 ? (
              <h2 className='font-normal text-[26px] md:text-[28px] lg:text-[34px] leading-none tracking-[-0.02em] text-black mb-2'>
                {rightTitleText}
              </h2>
            ) : (
              <h2 className='font-normal text-[26px] md:text-[28px] lg:text-[34px] leading-none tracking-[-0.02em] text-black mb-2'>
                {t('rightCard.title')}
              </h2>
            )}

            {useRightDescription ? (
              <div
                className='font-normal text-[14px] md:text-base leading-[22px] tracking-[0] text-[#2C2D30] esim-cms-right-desc [&_p]:m-0 [&_p+p]:mt-2'
                dangerouslySetInnerHTML={{
                  __html: sanitizeEditorHtml(rightDescriptionText),
                }}
              />
            ) : rightDescriptionText.length > 0 ? (
              <p className='font-normal text-[14px] md:text-base leading-[22px] tracking-[0] text-[#2C2D30]'>
                {rightDescriptionText}
              </p>
            ) : (
              <p className='font-normal text-[14px] md:text-base leading-[22px] tracking-[0] text-[#2C2D30]'>
                {t('rightCard.description')}
              </p>
            )}

            <div className={hasRightCms ? 'mt-5' : 'mt-3'}>
              <PromoCta
                label={capitalizeFirstLetter(cmsTwo?.cta?.label)}
                url={cmsTwo?.cta?.url}
                fallbackLabel={t('rightCard.button')}
              />

              <div
                className={`flex flex-col justify-start items-start gap-[10px] ${
                  hasRightCms ? 'mt-6' : 'mt-5'
                }`}
              >
                {rightHighlights.length > 0
                  ? rightHighlights.map((row, i) => (
                      <div
                        key={`right-hl-${i}-${row.label.slice(0, 24)}`}
                        className='flex items-center gap-1.5 font-normal text-[15px] leading-none tracking-[0] text-[#2C2D30]'
                      >
                        <div className='flex items-center justify-center'>
                          <CmsHighlightIcon
                            iconUrl={row.iconUrl}
                            fallbackIcon={
                              rightHighlightFallbackIcons[
                                i % rightHighlightFallbackIcons.length
                              ]
                            }
                          />
                        </div>
                        {capitalizeFirstLetter(row.label)}
                      </div>
                    ))
                  : null}
                {rightHighlights.length === 0 ? (
                  <>
                    <div className='flex items-center gap-1.5 font-normal text-[15px] leading-none tracking-[0] text-[#2C2D30]'>
                      <Image
                        src={EasyToUseIcon}
                        alt=''
                        width={16}
                        height={16}
                      />
                      {t('rightCard.easyUse')}
                    </div>
                    <div className='flex items-center gap-1.5 font-normal text-[15px] leading-none tracking-[0] text-[#2C2D30]'>
                      <Image
                        src={SmileEmojiIcon}
                        alt=''
                        width={17}
                        height={17}
                      />
                      {t('rightCard.easyEnjoy')}
                    </div>
                    <div className='flex items-center gap-1.5 font-normal text-[15px] leading-none tracking-[0] text-[#2C2D30]'>
                      <div className=''>
                        <Image
                          src={SettingIcon}
                          alt='Setting Icon'
                          width={16}
                          height={16}
                        />
                      </div>
                      {t('rightCard.easyInstall')}
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          {/* Girl Image */}
          <div className='max-w-[160px] md:max-w-[200px] lg:max-w-[220px] xl:max-w-[324px] absolute right-0 bottom-0 w-[65%] h-[85%] pointer-events-none z-0 transition-transform duration-700 group-hover:scale-105'>
            <FallbackImage
              src={rightImageSrc}
              fallbackSrc={girlImg}
              alt='Laughing woman using phone'
              fill
              className='object-contain object-bottom'
              priority
              quality={100}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
