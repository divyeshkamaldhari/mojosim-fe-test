'use client'

import Image, { type StaticImageData } from 'next/image'

import paymentIcon from '@/assets/icons/payment.svg'
import redInfiniteIcon from '@/assets/icons/red-infinite.svg'
import redLightningIcon from '@/assets/icons/red-lightning.svg'
import redMeaterIcon from '@/assets/icons/red-meater.svg'
import sealcheck from '@/assets/icons/seal-check-fill.svg'
import sealclose from '@/assets/icons/seal-close.svg'
import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { DestinationWhyChooseUsCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

type FeatureRow = {
  id: 'unlimited' | 'fees' | 'instant' | 'coverage'
  label: string
  icon: StaticImageData
  mojosim: boolean
  local: boolean
  limited: boolean
}

const STATIC_TITLE = 'Why choose us?'
const STATIC_SUBTITLE = 'Only mojoSim offers a quality premium service.'

const FEATURE_ROWS: readonly FeatureRow[] = [
  {
    id: 'unlimited',
    label: 'Unlimited data',
    icon: redInfiniteIcon,
    mojosim: true,
    local: false,
    limited: false,
  },
  {
    id: 'fees',
    label: 'No hidden fees',
    icon: paymentIcon,
    mojosim: true,
    local: false,
    limited: false,
  },
  {
    id: 'instant',
    label: 'Instant connection',
    icon: redLightningIcon,
    mojosim: true,
    local: false,
    limited: true,
  },
  {
    id: 'coverage',
    label: 'Fast and reliable coverage',
    icon: redMeaterIcon,
    mojosim: true,
    local: true,
    limited: false,
  },
]

/** Matches admin `rows[].icon` keys (`rowIconOptions.ts`). */
const ROW_ICON_BY_KEY: Record<string, StaticImageData> = {
  infinity: redInfiniteIcon,
  credit_card: paymentIcon,
  bolt: redLightningIcon,
  signal: redMeaterIcon,
}

function rowIconFromCms(icon: string): StaticImageData {
  return ROW_ICON_BY_KEY[icon] ?? redInfiniteIcon
}

function isValidDestinationWhyChooseUsCms(
  cms: DestinationWhyChooseUsCms | null | undefined
): cms is DestinationWhyChooseUsCms {
  if (!cms || typeof cms !== 'object') return false
  if (!Array.isArray(cms.columns) || cms.columns.length < 1) return false
  if (!Array.isArray(cms.rows) || cms.rows.length < 1) return false

  const colCount = cms.columns.length
  if (
    !cms.columns.every(
      c => typeof c?.key === 'string' && typeof c?.label === 'string'
    )
  ) {
    return false
  }

  return cms.rows.every(row => {
    if (typeof row?.label !== 'string' || typeof row?.icon !== 'string')
      return false
    if (!Array.isArray(row.values) || row.values.length !== colCount)
      return false
    return row.values.every(v => typeof v === 'boolean')
  })
}

function StatusIcon({ value }: Readonly<{ value: boolean }>) {
  if (value) {
    return (
      <Image alt={'sealcheckicon'} src={sealcheck} width={20} height={20} />
    )
  }

  return <Image alt={'sealcloseicon'} src={sealclose} width={18} height={18} />
}

type Props = Readonly<{
  /** From `GET /api/v1/content/destinationWhyChooseUs?locale=` — only present when published. */
  cms: DestinationWhyChooseUsCms | null
}>

export default function WhyChooseUsSection({ cms }: Props) {
  const useDynamic = isValidDestinationWhyChooseUsCms(cms)

  if (useDynamic) {
    const colCount = cms.columns.length
    const gridTemplate = `minmax(140px, 1.1fr) repeat(${colCount}, minmax(0, 1fr))`
    const title = capitalizeFirstLetter(cms.title)
    const subtitle = capitalizeFirstLetter(cms.subtitle)
    const titleIsHtml = hasVisibleRichText(title)
    const subtitleIsHtml = hasVisibleRichText(subtitle)

    return (
      <section className='w-full py-10 md:py-14 lg:py-20'>
        <div className='mx-auto w-full max-w-[1335px] px-5'>
          <div className='mx-auto w-full max-w-[1096px]'>
            <header className='text-center'>
              {titleIsHtml ? (
                <h2
                  className='font-normal text-[22px] md:text-[24px] lg:text-[30px] leading-none tracking-[-0.02em] text-center mb-[10px] text-black why-choose-cms-title [&_p]:m-0 [&_p+p]:mt-1'
                  dangerouslySetInnerHTML={{ __html: title }}
                />
              ) : (
                <h2 className='font-normal text-[22px] md:text-[24px] lg:text-[30px] leading-none tracking-[-0.02em] text-center mb-[10px] text-black'>
                  {title || STATIC_TITLE}
                </h2>
              )}
              {subtitleIsHtml ? (
                <div
                  className='font-normal text-[14px] md:text-[16px] leading-none tracking-normal text-center text-[#2C2D30] why-choose-cms-subtitle [&_p]:m-0 [&_p+p]:mt-2'
                  dangerouslySetInnerHTML={{ __html: subtitle }}
                />
              ) : (
                <p className='font-normal text-[14px] md:text-[16px] leading-none tracking-normal text-center text-[#2C2D30]'>
                  {subtitle || STATIC_SUBTITLE}
                </p>
              )}
            </header>

            <div className='mt-8 overflow-hidden  bg-white'>
              <div className='overflow-x-auto'>
                <div
                  className='min-w-[520px]'
                  style={{ minWidth: `${320 + colCount * 120}px` }}
                >
                  <div
                    className='grid'
                    style={{ gridTemplateColumns: gridTemplate }}
                  >
                    <div className='bg-white' />
                    {cms.columns.map((col, i) => (
                      <div
                        key={col.key || `col-${i}`}
                        className={`py-[21px] px-[12px] flex  items-center justify-center font-semibold lg:text-[14px] md:text-[16px] lg:text-[18px] leading-none tracking-[-0.02em] text-center border-r border-white last:border-r-0 ${
                          i === 0
                            ? 'text-white bg-[#FF063C] rounded-t-[14px]'
                            : 'bg-[#EBEDF2] text-[#636363] rounded-t-[14px]'
                        }`}
                      >
                        {col.label}
                      </div>
                    ))}
                  </div>

                  {cms.rows.map((row, index) => (
                    <div
                      key={`${row.label}-${index}`}
                      className={`grid border-t border-l border-r border-[#E5E7EB] overflow-hidden ${
                        index === 0 ? 'rounded-tl-[14px]' : ''
                      }${index === cms.rows.length - 1 ? 'rounded-b-[14px] border-b' : ''}`}
                      style={{ gridTemplateColumns: gridTemplate }}
                    >
                      <div className='flex h-[92px] border-r border-[#E3E6EA] flex-col items-center justify-center gap-2 px-4 text-center'>
                        <Image
                          src={rowIconFromCms(row.icon)}
                          alt={row.label}
                          width={16}
                          height={16}
                        />
                        <span className='font-normal text-[16px] leading-none tracking-[-0.02em] text-black'>
                          {capitalizeFirstLetter(row.label)}
                        </span>
                      </div>

                      {row.values.map((cell, ci) => (
                        <div
                          key={`c-${ci}`}
                          className={`flex h-[92px] items-center justify-center border-r border-[#E3E6EA] last:border-r-0 ${
                            ci === 0 ? 'bg-[#F5F6F8]' : 'bg-white'
                          }`}
                        >
                          <StatusIcon value={cell} />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className='w-full py-10 md:py-14 lg:py-[66px] lg:pt-[100px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mx-auto w-full max-w-[1096px]'>
          <header className='text-center'>
            <h2 className='font-normal text-[22px] md:text-[24px] lg:text-[30px] leading-none tracking-[-0.02em] text-center mb-[10px] text-black'>
              {STATIC_TITLE}
            </h2>
            <p className='font-normal text-[14px] md:text-[16px] leading-none tracking-normal text-center text-[#2C2D30]'>
              {STATIC_SUBTITLE}
            </p>
          </header>

          <div className='mt-8 overflow-hidden  bg-white'>
            <div className='overflow-x-auto'>
              <div className='min-w-[520px] md:min-w-[780px] lg:min-w-[1096px]'>
                <div className='grid grid-cols-[1.1fr_1fr_1fr_1fr]'>
                  <div className='bg-white' />
                  <div className='py-[21px] px-[12px] flex  items-center justify-center text-white font-semibold lg:text-[14px] md:text-[16px] lg:text-[18px] leading-none tracking-[-0.02em] text-center bg-[#FF063C]  rounded-t-[14px] border-r border-white'>
                    mojoSim
                  </div>
                  <div className='py-[21px] px-[12px] flex  items-center justify-center font-semibold lg:text-[14px] md:text-[16px] lg:text-[18px] leading-none tracking-[-0.02em] text-center bg-[#EBEDF2] text-[#636363] rounded-t-[14px] border-r border-white'>
                    Local provider
                  </div>
                  <div className='py-[21px] px-[12px] flex items-center justify-center font-semibold lg:text-[14px] md:text-[16px] lg:text-[18px] leading-none tracking-[-0.02em] text-center bg-[#EBEDF2] text-[#636363] rounded-t-[14px]'>
                    Limited data eSIM
                  </div>
                </div>

                {FEATURE_ROWS.map((row, index) => (
                  <div
                    key={row.id}
                    className={`grid grid-cols-[1.1fr_1fr_1fr_1fr] border-t border-l border-r border-[#E5E7EB] overflow-hidden ${
                      index === 0 ? 'rounded-tl-[14px]' : ''
                    }${index === FEATURE_ROWS.length - 1 ? 'rounded-b-[14px] border-b' : ''}`}
                  >
                    <div className='flex h-[92px] border-r border-[#E3E6EA] flex-col items-center justify-center gap-2 px-4 text-center'>
                      <Image
                        src={row.icon}
                        alt={row.label}
                        width={16}
                        height={16}
                      />
                      <span className='font-normal text-[16px] leading-none tracking-[-0.02em] text-black'>
                        {row.label}
                      </span>
                    </div>

                    <div className='flex h-[92px] border-r border-[#E3E6EA] items-center justify-center bg-[#F5F6F8]'>
                      <StatusIcon value={row.mojosim} />
                    </div>
                    <div className='flex h-[92px] items-center justify-center border-r border-[#E3E6EA] bg-white'>
                      <StatusIcon value={row.local} />
                    </div>
                    <div className='flex h-[92px] items-center justify-center bg-white'>
                      <StatusIcon value={row.limited} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
