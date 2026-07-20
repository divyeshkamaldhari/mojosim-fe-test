import React from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import EastIcon from '@mui/icons-material/East'
import TrollyIcon from '@/assets/icons/trolly.svg'
import PhoneQrIcon from '@/assets/icons/phone-qr.svg'
import PhoneSignalIcon from '@/assets/icons/phone.svg'
import Link from 'next/link'

import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { resolveContentMediaUrl } from '@/lib/published-content'
import FallbackImage from './FallbackImage'
import { HomeStepsCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

type StepsTranslationNamespace = 'Steps' | 'PlansSteps'

const STEP_TEXT_CLASS =
  'max-w-[285px] mx-auto leading-[1.3] font-normal text-[14px] md:text-base tracking-[0] text-center text-[#2C2D30] m-0'

const FALLBACK_ICONS = [
  { src: TrollyIcon, alt: 'Trollley', w: 70, h: 70 },
  { src: PhoneQrIcon, alt: 'Phone QR', w: 64, h: 64 },
  { src: PhoneSignalIcon, alt: 'Phone Signal', w: 70, h: 70 },
] as const

function renderStepsSectionHighlight(chunks: React.ReactNode) {
  return <span className='text-black font-semibold'>{chunks}</span>
}

function renderStepsSectionLink(chunks: React.ReactNode) {
  return (
    <Link
      href='/destinations'
      className='mt-[10px] inline-flex items-center gap-2 font-semibold underline underline-offset-2 decoration-[#2C2D30]/30 hover:decoration-[#2C2D30] transition-colors'
    >
      {chunks}
      <EastIcon sx={{ fontSize: 18 }} />
    </Link>
  )
}

type StepRow = {
  key: string
  number: string
  icon: React.ReactNode
  text: React.ReactNode
}

function fallbackStepRich(
  t: ReturnType<typeof useTranslations<StepsTranslationNamespace>>,
  index: number
): React.ReactNode {
  if (index === 0) {
    return t.rich('step1', {
      highlight: renderStepsSectionHighlight,
      link: renderStepsSectionLink,
    })
  }
  if (index === 1) {
    return t.rich('step2', {
      highlight: renderStepsSectionHighlight,
    })
  }
  if (index === 2) {
    return t.rich('step3', {
      highlight: renderStepsSectionHighlight,
    })
  }
  return null
}

export default function StepsSection({
  translationNamespace = 'Steps',
  cms = null,
}: Readonly<{
  translationNamespace?: StepsTranslationNamespace
  /** Published `homeSteps` (homepage only); omitted or null keeps translation-driven steps. */
  cms?: HomeStepsCms | null
}>) {
  const t = useTranslations(translationNamespace)

  const rawItems = cms?.items
  const cmsSlice =
    Array.isArray(rawItems) && rawItems.length > 0 ? rawItems.slice(0, 6) : null

  const steps: StepRow[] = cmsSlice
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

        const descHtml = capitalizeFirstLetter(item.description?.trim() ?? '')
        const fallbackRich = fallbackStepRich(t, i)

        let text: React.ReactNode
        if (hasVisibleRichText(descHtml)) {
          text = (
            <div
              className={`${STEP_TEXT_CLASS} steps-cms-desc [&_a]:underline [&_p]:m-0 [&_p+p]:mt-2`}
              dangerouslySetInnerHTML={{ __html: descHtml }}
            />
          )
        } else if (descHtml.length > 0) {
          text = <p className={STEP_TEXT_CLASS}>{descHtml}</p>
        } else if (fallbackRich === null) {
          text = <div className={STEP_TEXT_CLASS} />
        } else {
          text = <div className={STEP_TEXT_CLASS}>{fallbackRich}</div>
        }

        return {
          key: `step-${i}-${String(i + 1).padStart(2, '0')}`,
          number: String(i + 1).padStart(2, '0'),
          icon,
          text,
        }
      })
    : [
        {
          key: 'step-01',
          number: '01',
          icon: (
            <Image src={TrollyIcon} alt='Trollley' width={70} height={70} />
          ),
          text: (
            <div className={STEP_TEXT_CLASS}>
              {t.rich('step1', {
                highlight: renderStepsSectionHighlight,
                link: renderStepsSectionLink,
              })}
            </div>
          ),
        },
        {
          key: 'step-02',
          number: '02',
          icon: (
            <Image src={PhoneQrIcon} alt='Phone QR' width={64} height={64} />
          ),
          text: (
            <div className={STEP_TEXT_CLASS}>
              {t.rich('step2', {
                highlight: renderStepsSectionHighlight,
              })}
            </div>
          ),
        },
        {
          key: 'step-03',
          number: '03',
          icon: (
            <Image
              src={PhoneSignalIcon}
              alt='Phone Signal'
              width={70}
              height={70}
            />
          ),
          text: (
            <div className={STEP_TEXT_CLASS}>
              {t.rich('step3', {
                highlight: renderStepsSectionHighlight,
              })}
            </div>
          ),
        },
      ]

  return (
    <section className='w-full bg-white pt-[30px] pb-12 md:pt-[42px] md:pb-16 lg:pt-[55px] lg:pb-20'>
      <div className='max-w-[1335px] mx-auto  px-5'>
        <div className='bg-[#F0F9F8] rounded-[20px] pt-[30px] pb-[30px] md:pt-[40px] md:pb-[40px] lg:pt-[55px] lg:pb-[75px] px-5 flex flex-col items-center relative overflow-hidden'>
          {/* Decorative Background Elements */}
          <div className='absolute top-[-10%] right-[-10%] w-[30%] h-[30%] bg-primary/5 rounded-full blur-[80px] pointer-events-none' />
          <div className='absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-secondary/5 rounded-full blur-[80px] pointer-events-none' />

          <h2 className='font-normal text-[24px] md:text-[28px] lg:text-[30px] leading-none tracking-[-0.02em] text-center text-black m-0'>
            {t('title')}
          </h2>

          <div className='relative w-full max-w-[1240px] z-10 mt-[32px] md:mt-[44px] lg:mt-[55px]'>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 lg:gap-24 w-full relative z-10'>
              {steps.map(step => (
                <div
                  key={step.key}
                  className='flex flex-col items-center text-center group cursor-default transition-transform duration-500 hover:-translate-y-2'
                >
                  <div className='relative mb-5 flex items-center justify-center'>
                    <div className='flex items-center justify-center transition-all duration-500 relative z-10'>
                      <div className='ms-icon-img-steps'>{step.icon}</div>
                    </div>

                    <div className='absolute top-2 right-2 translate-x-1/2 -translate-y-1/2 rounded-full w-[24px] h-[24px] lg:w-[29px] lg:h-[29px] bg-[#00B093] flex items-center justify-center font-semibold text-[12px] lg:text-base leading-none tracking-[0] text-center text-white group-hover:scale-110 group-hover:rotate-360 transition-all duration-700 z-20 shadow-md'>
                      {step.number}
                    </div>
                  </div>

                  {step.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
