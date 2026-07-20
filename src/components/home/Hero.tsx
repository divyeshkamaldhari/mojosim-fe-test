'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import manImg from '@/assets/images/man.png'
import mountainBg from '@/assets/images/mountain-banner.png'
import UnlimitedIcon from '@/assets/icons/unlimitted.svg'
import HeroSearchCard from './HeroSearchCard'

import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { resolveContentMediaUrl } from '@/lib/published-content'
import FallbackImage from './FallbackImage'
import { HomeHeroCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

type HeroProps = Readonly<{
  cms?: HomeHeroCms | null
}>

export default function Hero({ cms = null }: HeroProps) {
  const t = useTranslations('Hero')
  const subheadlineHtml = capitalizeFirstLetter(cms?.subheadline ?? '')
  const headlineHtml = capitalizeFirstLetter(cms?.headline ?? '')
  const descriptionHtml = capitalizeFirstLetter(cms?.description ?? '')
  const useSubheadline = hasVisibleRichText(subheadlineHtml)
  const useHeadline = hasVisibleRichText(headlineHtml)
  const useDescription = hasVisibleRichText(descriptionHtml)

  const destPh = capitalizeFirstLetter(
    cms?.searchForm?.destinationPlaceholder?.trim()
  )
  const daysPh = capitalizeFirstLetter(cms?.searchForm?.daysPlaceholder?.trim())
  const btnLabel = capitalizeFirstLetter(cms?.searchForm?.buttonLabel?.trim())

  const bgUrl = cms?.media?.heroBackgroundImageUrl?.trim()
  const primaryUrl = cms?.media?.heroPrimaryImageUrl?.trim()

  const backgroundSrc = bgUrl ? resolveContentMediaUrl(bgUrl) : mountainBg
  const primarySrc = primaryUrl ? resolveContentMediaUrl(primaryUrl) : manImg

  return (
    <section className='relative w-full min-h-[500px] md:min-h-[600px] lg:min-h-[700px] xl:min-h-[850px] flex items-center bg-white overflow-visible py-10 lg:py-0 pt-[130px] md:pt-[150px] lg:pt-[122px]'>
      {/* --- BACKGROUND ELEMENTS --- */}
      {/* background image */}
      <div className='absolute right-[0%] top-0 bottom-0 w-full md:w-full lg:w-full pointer-events-none  hidden md:block'>
        <FallbackImage
          src={backgroundSrc}
          fallbackSrc={mountainBg}
          alt='Mountain landscape background'
          fill
          priority
          className='object-cover object-center select-none'
          style={{
            maskImage:
              'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 35%)',
            WebkitMaskImage:
              'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 35%)',
          }}
        />
      </div>

      {/* Decorative Blob */}
      <div className='absolute left-[-10%] top-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[100px] pointer-events-none' />

      <div className='max-w-[1335px] mx-auto w-full px-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-20'>
        {/* === LEFT COLUMN (Text & Form) === */}
        <div className='lg:col-span-7 flex flex-col pt-10 lg:pt-0'>
          {useSubheadline ? (
            <div
              className='font-normal text-[16px] leading-[1.3] tracking-[0] text-black mb-3 hero-cms-subheadline [&_p]:m-0 [&_p+p]:mt-1'
              dangerouslySetInnerHTML={{ __html: subheadlineHtml }}
            />
          ) : (
            <p className='font-normal text-[16px] leading-[1.3] tracking-[0] text-black mb-3'>
              {' '}
              {t('badge')}
            </p>
          )}

          {useHeadline ? (
            <h1
              className='text-[30px] md:text-[34px]  lg:text-[42px] xl:text-[50px] leading-[1.2] font-normal text-[#111827] mb-4 md:mb-5 lg:mb-6 tracking-tight max-w-[800px] hero-cms-headline [&_p]:m-0 [&_p+p]:mt-2'
              dangerouslySetInnerHTML={{ __html: headlineHtml }}
            />
          ) : (
            <h1 className='text-[30px] md:text-[34px]  lg:text-[42px] xl:text-[50px] leading-[1.2] font-normal text-[#111827] mb-4 md:mb-5 lg:mb-6 tracking-tight max-w-[800px]'>
              {t('title1')}
              <span className='text-secondary relative inline-block'>
                {t('title2')}
              </span>
              {t('title3')}
            </h1>
          )}

          {useDescription ? (
            <div
              className='max-w-[579px] font-normal text-[16px] leading-[1.3] tracking-[0] text-black mb-4 md:mb-8 hero-cms-description [&_p]:m-0 [&_p+p]:mt-3'
              dangerouslySetInnerHTML={{ __html: descriptionHtml }}
            />
          ) : (
            <p className='max-w-[579px] font-normal text-[16px] leading-[1.3] tracking-[0] text-black mb-4 md:mb-8'>
              {t('description')}
            </p>
          )}

          <HeroSearchCard
            title={t('idealPlan')}
            destinationPlaceholder={
              destPh && destPh.length > 0 ? destPh : t('travelPlaceholder')
            }
            daysPlaceholder={
              daysPh && daysPh.length > 0 ? daysPh : t('daysPlaceholder')
            }
            searchLabel={
              btnLabel && btnLabel.length > 0 ? btnLabel : t('searchButton')
            }
          />
        </div>

        {/* === RIGHT COLUMN (Hero Image) === */}
        <div className='lg:col-span-5 relative top-0 md:top-[100px] lg:top-[80px] h-full min-h-[420px] lg:min-h-[700px] w-full flex justify-center lg:justify-end items-center'>
          {/* Main Backing Element */}
          <div
            className='absolute z-0 w-[350px] lg:w-[480px] h-[550px] lg:h-[700px] bg-secondary rounded-[40px] shadow-2xl overflow-hidden'
            style={{
              top: '55%',
              left: '50%',
              transform: 'translate(-50%, -50%) rotate(-2deg)',
              display: 'none',
              clipPath: 'polygon(0% 0%, 75% 0%, 100% 15%, 100% 100%, 0% 100%)',
            }}
          >
            {/* Inner Pattern Decorative */}
            <div
              className='absolute inset-0 opacity-10'
              style={{
                backgroundImage:
                  'radial-gradient(circle, white 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />
          </div>

          {/* Supporting Image Elements (floating) */}
          <div className='d-none absolute top-[20%] right-[-5%] bg-white p-4 rounded-2xl shadow-xl z-20 animate-bounce-slow hidden'>
            <div className='flex items-center space-x-3'>
              <div className='p-2 bg-green-100 rounded-lg'>
                <Image src={UnlimitedIcon} alt='' width={24} height={24} />
              </div>
              <div className='pr-4 text-left'>
                <p className='text-[11px] text-gray-400 font-bold uppercase tracking-wider'>
                  Status
                </p>
                <p className='text-[14px] text-gray-900 font-extrabold'>
                  Unlimited Data
                </p>
              </div>
            </div>
          </div>

          {/* Traveler Hero Image */}
          <div className='relative z-10 w-[380px] lg:w-[580px] h-full min-h-[420px] lg:min-h-[750px] pointer-events-none'>
            <FallbackImage
              src={primarySrc}
              fallbackSrc={manImg}
              alt='Traveler using smartphone'
              fill
              priority
              quality={100}
              className='object-contain object-bottom transition-transform duration-700 hover:scale-[1.02]'
            />
          </div>
        </div>
      </div>
    </section>
  )
}
