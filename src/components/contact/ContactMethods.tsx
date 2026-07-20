import type { ReactNode } from 'react'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/routing'
import { PATH_LIST } from '@/constants/pathlist'
import messageIcon from '@/assets/icons/message.svg'
import mailIcon from '@/assets/icons/mail.svg'
import whatsappIcon from '@/assets/icons/whatsapp.svg'
import FallbackImage from '@/components/home/FallbackImage'
import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { isSafeLinkUrl } from '@/lib/rich-text-security'
import { resolveContentMediaUrl } from '@/lib/published-content'
import { ContactWayCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

const ICON_SIZE = 44

const STATIC_FALLBACK_ICONS = [messageIcon, mailIcon, whatsappIcon] as const

const CARD_CLASS =
  'flex flex-col items-center border border-[#DEDEDE] p-[24px] rounded-[10px] bg-[#F5FBFF] text-center'

function emailRichLink(chunks: ReactNode) {
  return (
    <a
      href='mailto:support@mojosim.com'
      className='font-semibold text-inherit no-underline hover:underline'
    >
      {chunks}
    </a>
  )
}

function normalizeHtmlTags(html: string): string {
  if (!html) return ''
  return html.replaceAll(
    /<(\/?[A-Za-z0-9]+)\b([^>]*)>/g,
    (_, tagName, attrs) => {
      return `<${tagName.toLowerCase()}${attrs}>`
    }
  )
}

function cleanCmsHtmlForLink(html: string): string {
  if (!html) return ''
  const noLinks = html.replaceAll(/<a\b[^>]*>(.*?)<\/a>/gi, '$1')
  return normalizeHtmlTags(noLinks)
}

function plainTextFromRich(html: string): string {
  return html
    .replaceAll(/<[^>]*>/g, ' ')
    .replaceAll(/&nbsp;/gi, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
}

function buildCmsRows(cms: ContactWayCms | null | undefined) {
  if (!cms?.items?.length) return []

  return cms.items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      const link = item.link?.trim() ?? ''
      return Boolean(
        link && isSafeLinkUrl(link) && hasVisibleRichText(item.title)
      )
    })
    .slice(0, 6)
}

type ContactMethodsProps = Readonly<{
  /** Published `contactWay` block; missing or invalid rows use the static cards below. */
  cms?: ContactWayCms | null
}>

export default async function ContactMethods({
  cms = null,
}: ContactMethodsProps) {
  const t = await getTranslations('ContactMethods')

  const title = capitalizeFirstLetter(cms?.title)
  const subtitle = capitalizeFirstLetter(cms?.subtitle)
  const useHeading = hasVisibleRichText(title)
  const useSubheading = hasVisibleRichText(subtitle)
  const cmsRows = buildCmsRows(cms)
  const showCmsGrid = cmsRows.length > 0

  return (
    <section className='w-full pb-[25px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mx-auto flex w-full max-w-[978px] flex-col justify-between gap-4 text-[#111827] md:h-[353px] md:gap-3'>
          <header className='text-center'>
            {useHeading ? (
              <h2
                className='font-normal text-[24px] md:text-[26px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black mb-[8px] contact-methods-cms-title [&_p]:m-0 [&_p+p]:mt-1'
                dangerouslySetInnerHTML={{ __html: normalizeHtmlTags(title!) }}
              />
            ) : (
              <h2 className='font-normal text-[24px] md:text-[26px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black mb-[8px]'>
                {t('title')}
              </h2>
            )}
            {useSubheading ? (
              <div
                className='mx-auto max-w-[720px] font-lota font-normal text-[14px] md:text-[16px] lg:text-[18px] leading-[100%] tracking-normal text-center contact-methods-cms-subtitle [&_p]:m-0 [&_p+p]:mt-2'
                dangerouslySetInnerHTML={{
                  __html: normalizeHtmlTags(subtitle!),
                }}
              />
            ) : (
              <p className='mx-auto max-w-[720px] font-lota font-normal text-[14px] md:text-[16px] lg:text-[18px] leading-[100%] tracking-normal text-center '>
                {t('subtitle')}
              </p>
            )}
          </header>

          {showCmsGrid ? (
            <div className='grid w-full grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3 lg:gap-[30px]'>
              {cmsRows.map(({ item, index }) => {
                const href = item.link.trim()
                const rawIcon = item.iconUrl?.trim() ?? ''
                const resolvedIcon = rawIcon
                  ? resolveContentMediaUrl(rawIcon)
                  : ''
                const fallbackIcon =
                  STATIC_FALLBACK_ICONS[index % STATIC_FALLBACK_ICONS.length]
                const itemTitle = capitalizeFirstLetter(item.title)
                const itemSubtitle = capitalizeFirstLetter(item.subtitle)
                const alt = plainTextFromRich(itemTitle) || t('messageIconAlt')

                return (
                  <Link
                    key={`contact-way-${index}`}
                    href={href}
                    target='_blank'
                    rel='noopener noreferrer'
                    className={CARD_CLASS}
                  >
                    <div className='relative mb-2 flex h-[52px] w-[52px] shrink-0 items-center justify-center'>
                      {resolvedIcon ? (
                        <FallbackImage
                          src={resolvedIcon}
                          fallbackSrc={fallbackIcon}
                          alt={alt}
                          width={ICON_SIZE}
                          height={ICON_SIZE}
                          className='object-contain'
                        />
                      ) : (
                        <Image
                          src={fallbackIcon}
                          alt={alt}
                          width={ICON_SIZE}
                          height={ICON_SIZE}
                          className='object-contain'
                        />
                      )}
                    </div>
                    <div
                      className='font-normal text-[14px] md:text-[16px] lg:text-[18px] leading-[1.2] tracking-normal text-center text-[#37383B] contact-methods-cms-item-title [&_p]:m-0 [&_p+p]:mt-1'
                      dangerouslySetInnerHTML={{
                        __html: cleanCmsHtmlForLink(itemTitle),
                      }}
                    />
                    {hasVisibleRichText(itemSubtitle) ? (
                      <div
                        className='mt-2 font-normal text-[14px] md:text-[16px] lg:text-[18px] leading-[1.2] tracking-normal text-center text-[#37383B] contact-methods-cms-item-subtitle [&_p]:m-0 [&_p+p]:mt-1'
                        dangerouslySetInnerHTML={{
                          __html: cleanCmsHtmlForLink(itemSubtitle),
                        }}
                      />
                    ) : null}
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className='grid w-full grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-3 lg:gap-[30px]'>
              <Link href='sms:345435354' target='_blank' className={CARD_CLASS}>
                <div className='mb-2 flex h-[52px] w-[52px] items-center justify-center'>
                  <Image
                    src={messageIcon}
                    alt={t('messageIconAlt')}
                    width={ICON_SIZE}
                    height={ICON_SIZE}
                    className='object-contain'
                  />
                </div>
                <p className='font-normal text-[14px] md:text-[16px] lg:text-[18px] leading-[1.2] tracking-normal text-center text-[#37383B]'>
                  {t('chatTitle')}
                </p>
              </Link>

              <div className={CARD_CLASS}>
                <div className='mb-2 flex h-[52px] w-[52px] items-center justify-center'>
                  <Image
                    src={mailIcon}
                    alt={t('mailIconAlt')}
                    width={ICON_SIZE}
                    height={ICON_SIZE}
                    className='object-contain'
                  />
                </div>
                <p className='font-normal text-[14px] md:text-[16px] lg:text-[18px] leading-[1.2] tracking-normal text-center text-[#37383B]'>
                  {t('emailTitle')}
                </p>
                <p className='mt-2 font-normal text-[14px] md:text-[16px] leading-[1.2] tracking-normal text-center text-[#37383B]'>
                  {t.rich('emailSecondary', {
                    email: emailRichLink,
                  })}
                </p>
              </div>

              <Link
                href='https://wa.me/16613848482'
                target='_blank'
                className={CARD_CLASS}
              >
                <div className='mb-2 flex h-[52px] w-[52px] items-center justify-center'>
                  <Image
                    src={whatsappIcon}
                    alt={t('whatsappIconAlt')}
                    width={ICON_SIZE}
                    height={ICON_SIZE}
                    className='object-contain'
                  />
                </div>
                <p className='font-normal text-[14px] md:text-[16px] lg:text-[18px] leading-[1.2] tracking-normal text-center text-[#37383B]'>
                  {t('whatsappTitle')}
                </p>
              </Link>
            </div>
          )}

          <Link
            href={PATH_LIST.FAQ}
            className='relative flex w-full items-center justify-center bg-white text-[#2C2D30] border border-[#DEDEDE] rounded-[10px] font-normal text-[16px] leading-[1.2] tracking-normal text-center py-[21px] px-[25px]'
          >
            <span>{t('faqCta')}</span>
            <span
              className='pointer-events-none absolute right-4 text-[18px] leading-none text-[#111827]'
              aria-hidden
            >
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
