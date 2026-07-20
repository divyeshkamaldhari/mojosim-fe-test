import React from 'react'
import { Link } from '@/i18n/routing'
import { PATH_LIST } from '@/constants/pathlist'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import logoImg from '@/assets/images/logo.png'
import AppleIcon from '@mui/icons-material/Apple'

// Social Icons from assets
import FacebookIcon from '@/assets/icons/facebook.svg'
import InstagramIcon from '@/assets/icons/instagram.svg'
import YoutubeIcon from '@/assets/icons/youtube.svg'
import TwitterIcon from '@/assets/icons/twitter.svg'
import LinkedinIcon from '@/assets/icons/linkedin.svg'
import footerHrefMap, {
  footerDestinationLinksByKey,
} from '@/constants/footerHref'
import { resolveContentMediaUrl } from '@/lib/published-content'
import FallbackImage from '@/components/home/FallbackImage'
import { GlobalFooterCms } from '@/interfaces/public-content.interface'

const FooterSection = ({
  title,
  links,
  hrefByLinkKey,
}: {
  title: string
  links: Record<string, string>
  /** When set, each entry’s href comes from this map (keys = translation keys like usa, all). */
  hrefByLinkKey?: Record<string, string>
}) => {
  const getHref = (text: string) => {
    const lowerText = text.toLowerCase()

    for (const key in footerHrefMap) {
      if (lowerText.includes(key)) {
        return footerHrefMap[key]
      }
    }

    return '/'
  }

  return (
    <div className='flex flex-col'>
      <h4 className='font-semibold text-[16px] leading-[100%] tracking-[0%] text-[#141311] mb-[17px]'>
        {title}
      </h4>
      <ul className='flex flex-col gap-[10px] md:gap-[12px] lg:gap-[15px]'>
        {Object.entries(links).map(([key, linkText]) => (
          <li key={key}>
            <Link
              href={hrefByLinkKey?.[key] ?? getHref(linkText)}
              className='font-normal text-[15px] leading-[100%] tracking-[0%] text-[#141311] hover:text-primary transition-colors'
            >
              {linkText}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function isSafeExternalUrl(raw: string): boolean {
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

type FooterProps = Readonly<{
  /** Published `globalFooter`; missing fields fall back to i18n/static footer. */
  cms?: GlobalFooterCms | null
}>

export default function Footer({ cms = null }: FooterProps) {
  const t = useTranslations('Footer')
  const cmsGroups = Array.isArray(cms?.linkGroups) ? cms.linkGroups : []
  const hasCmsGroups = cmsGroups.length >= 5

  const logoUrl = cms?.logoUrl?.trim()
  const logoSrc = logoUrl ? resolveContentMediaUrl(logoUrl) : logoImg

  const socialHrefByPlatform = new Map(
    (Array.isArray(cms?.socialLinks) ? cms.socialLinks : [])
      .map(item => [item.platform?.toLowerCase().trim(), item.url?.trim()])
      .filter(
        (item): item is [string, string] => Boolean(item[0]) && Boolean(item[1])
      )
  )

  const socialLinks = [
    {
      icon: FacebookIcon,
      label: 'Facebook',
      href: socialHrefByPlatform.get('facebook') || 'https://facebook.com',
    },
    {
      icon: InstagramIcon,
      label: 'Instagram',
      href: socialHrefByPlatform.get('instagram') || 'https://instagram.com',
    },
    {
      icon: YoutubeIcon,
      label: 'YouTube',
      href: socialHrefByPlatform.get('youtube') || 'https://youtube.com',
    },
    {
      icon: TwitterIcon,
      label: 'X',
      href:
        socialHrefByPlatform.get('x') ||
        socialHrefByPlatform.get('twitter') ||
        'https://x.com',
    },
    {
      icon: LinkedinIcon,
      label: 'LinkedIn',
      href: socialHrefByPlatform.get('linkedin') || 'https://linkedin.com',
    },
  ]

  const appLinks = Array.isArray(cms?.appLinks) ? cms.appLinks : []
  const appStoreUrl =
    appLinks.find(item => item.platform?.toLowerCase().includes('app'))?.url ||
    ''
  const playStoreUrl =
    appLinks.find(item => item.platform?.toLowerCase().includes('play'))?.url ||
    ''
  const appStoreHref = isSafeExternalUrl(appStoreUrl) ? appStoreUrl : '#'
  const playStoreHref = isSafeExternalUrl(playStoreUrl) ? playStoreUrl : '#'

  const rights = cms?.bottomBar?.copyrightText?.trim() || t('rights')
  const legalNote = cms?.bottomBar?.legalNoteText?.trim() || t('disclaimer')
  const termsMarker = 'Terms of Service'
  const markerIndex = legalNote.indexOf(termsMarker)
  const legalBefore =
    markerIndex >= 0 ? legalNote.slice(0, markerIndex) : legalNote
  const legalAfter =
    markerIndex >= 0 ? legalNote.slice(markerIndex + termsMarker.length) : ''

  return (
    <footer className='w-full bg-[#F0F2F4]'>
      <div className='w-full max-w-[1335px] mx-auto px-5 '>
        {/* Top Content: 5 Columns */}
        <div className='pt-[30px] pb-[32px] md:pt-[50px] md:pb-[56px] lg:pt-[67px] lg:pb-[74px]  grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[320px_repeat(4,1fr)_170px] gap-6 md:gap-10 lg:gap-11'>
          {/* Column 1: Logo, App Links, Social */}
          <div className='flex flex-col'>
            <Link href='/'>
              <FallbackImage
                src={logoSrc}
                fallbackSrc={logoImg}
                alt='MojoSim Logo'
                width={140}
                height={40}
                className='object-contain  mb-6'
              />
            </Link>

            {/* App Buttons (Outline Style) */}
            <div className='flex flex-wrap gap-[10px]  mb-6'>
              <a
                href={appStoreHref}
                target='_blank'
                rel='noopener noreferrer'
                className='flex items-center gap-[10px] border border-[#141311] py-[10px] px-[24px] rounded-[10px] hover:border-primary/30 hover:shadow-lg transition-all duration-300 cursor-pointer group'
              >
                <AppleIcon
                  sx={{ fontSize: 24 }}
                  className='group-hover:text-black transition-colors'
                />
                <div className='flex flex-col items-start leading-tight'>
                  {/* <span className='text-[9px] uppercase font-bold text-gray-400 mb-0.5 tracking-wider'>
                    Download on the
                  </span> */}
                  <span className='text-[14px] font-extrabold text-gray-900'>
                    App Store
                  </span>
                </div>
              </a>
              <a
                href={playStoreHref}
                target='_blank'
                rel='noopener noreferrer'
                className='flex items-center gap-[10px] border border-[#141311] py-[10px] px-[24px] rounded-[10px] hover:border-primary/30 hover:shadow-lg transition-all duration-300 cursor-pointer group'
              >
                <div className='w-6 h-6 flex items-center justify-center'>
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    width='24'
                    height='24'
                    viewBox='0 0 24 24'
                    fill='none'
                  >
                    <g clipPath='url(#clip0_81_15)'>
                      <path
                        d='M5.23825 0.383825C4.2993 -0.135145 3.19686 -0.123146 2.26392 0.391325L13.1983 10.4783L16.8716 6.80496L5.23825 0.383825Z'
                        fill='#141311'
                      />
                      <path
                        d='M1.17071 1.42334C0.903724 1.85982 0.750732 2.35929 0.750732 2.88876V21.1067C0.750732 21.6197 0.890225 22.1087 1.14221 22.5361L12.1381 11.5403L1.17071 1.42334Z'
                        fill='#141311'
                      />
                      <path
                        d='M21.7419 9.49296L18.2381 7.55957L14.3008 11.4953L19.126 15.9456L21.7434 14.5012C22.6853 13.9792 23.2493 13.0433 23.2493 11.9963C23.2478 10.9494 22.6853 10.0134 21.7419 9.49296Z'
                        fill='#141311'
                      />
                      <path
                        d='M13.2405 12.5571L2.2146 23.583C2.69307 23.856 3.21804 24 3.74601 24C4.25598 24 4.76896 23.871 5.23843 23.6115L17.7432 16.7104L13.2405 12.5571Z'
                        fill='#141311'
                      />
                    </g>
                    <defs>
                      <clipPath id='clip0_81_15'>
                        <rect width='24' height='24' fill='white' />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
                <div className='flex flex-col items-start leading-tight'>
                  <span className='text-[14px] font-extrabold text-gray-900'>
                    Google Play
                  </span>
                </div>
              </a>
            </div>

            {/* Social Links */}
            <div className='flex items-center gap-6 mt-auto'>
              {socialLinks.map(social => (
                <a
                  key={social.label}
                  href={social.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  className=' hover:opacity-100 transition-all duration-300 hover:scale-110'
                >
                  <Image
                    src={social.icon}
                    alt={social.label}
                    width={22}
                    height={22}
                  />
                </a>
              ))}
            </div>
          </div>

          {/* Columns 2-5: Nav Sections */}
          {hasCmsGroups ? (
            cmsGroups.slice(0, 5).map(group => (
              <div
                className='flex flex-col'
                key={`cms-group-${group.title}-${(group.links || []).length}`}
              >
                <h4 className='font-semibold text-[16px] leading-[100%] tracking-[0%] text-[#141311] mb-[17px]'>
                  {group.title}
                </h4>
                <ul className='flex flex-col gap-[10px] md:gap-[12px] lg:gap-[15px]'>
                  {(Array.isArray(group.links) ? group.links : []).map(
                    (item, itemIndex) => {
                      const href = isSafeExternalUrl(item.url) ? item.url : '/'
                      return (
                        <li key={`${item.label}-${String(itemIndex)}`}>
                          <Link
                            href={href}
                            className='font-normal text-[15px] leading-[100%] tracking-[0%] text-[#141311] hover:text-primary transition-colors'
                          >
                            {item.label}
                          </Link>
                        </li>
                      )
                    }
                  )}
                </ul>
              </div>
            ))
          ) : (
            <>
              <FooterSection
                title={t('sections.about.title')}
                links={t.raw('sections.about.links')}
              />
              <FooterSection
                title={t('sections.destinations.title')}
                links={t.raw('sections.destinations.links')}
                hrefByLinkKey={footerDestinationLinksByKey}
              />
              <FooterSection
                title={t('sections.legal.title')}
                links={t.raw('sections.legal.links')}
              />

              {/* Temporarily hidden — For Business footer section
              <div className='flex flex-col'>
                <FooterSection
                  title={t('sections.business.title')}
                  links={t.raw('sections.business.links')}
                />
              </div>
              */}
              <div className='flex flex-col'>
                <FooterSection
                  title={t('sections.interest.title')}
                  links={t.raw('sections.interest.links')}
                />
              </div>
            </>
          )}
        </div>
      </div>
      {/* Bottom Bar */}
      <div className='border-t border-[#CDD2D7] py-[16px] md:py-[24px] lg:py-[38px]'>
        <div className='w-full max-w-[1335px] mx-auto px-5 flex flex-col lg:flex-row justify-between items-center gap-4 md:gap-4 lg:gap-8'>
          <p className='text-[#141311] font-normal text-[15px] leading-[100%]'>
            {rights}
          </p>
          <div className='text-[#141311] font-normal text-[15px] leading-[1.2] text-center md:text-right max-w-[600px]'>
            {legalBefore}
            <Link
              href={PATH_LIST.TERMS_OF_SERVICE}
              className='font-normal text-[15px] leading-[100%] text-[#141311] underline'
            >
              {t('termsOfService')}
            </Link>
            {legalAfter}
          </div>
        </div>
      </div>
    </footer>
  )
}
