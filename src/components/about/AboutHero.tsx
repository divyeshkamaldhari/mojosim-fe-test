'use client'

import React, { useCallback } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { useTranslations } from 'next-intl'

import { aboutHeroSlides, teamMembers } from '@/constants/aboutTeam'
import AboutTeamMemberCard from '@/components/about/AboutTeamMemberCard'
import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { resolveContentMediaUrl } from '@/lib/published-content'
import { AboutHeroCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

const SLIDE_GRID_CLASS =
  'flex-[0_0_100%] min-w-0 grid grid-cols-2 gap-[14px] md:grid-cols-3 lg:grid-cols-3 '

const NAV_BUTTON_CLASS =
  'flex items-center justify-center h-[56px] w-[100px] border border-[#C6CBCD] bg-white rounded-[8px] text-[#B3B9BC] hover:text-black hover:border-black transition-all duration-300'

function renderAboutDescriptionBrand(chunks: React.ReactNode) {
  return <span className='text-[#ff063c]'>{chunks}</span>
}

function CarouselNavButton({
  direction,
  onClick,
}: Readonly<{
  direction: 'prev' | 'next'
  onClick: () => void
}>) {
  const Icon = direction === 'prev' ? ChevronLeftIcon : ChevronRightIcon

  return (
    <button
      type='button'
      className={NAV_BUTTON_CLASS}
      aria-label={direction === 'prev' ? 'Previous slide' : 'Next slide'}
      onClick={onClick}
    >
      <Icon />
    </button>
  )
}

type AboutHeroProps = Readonly<{
  /** Published `aboutHero` block; missing values fall back to translations/static team cards. */
  cms?: AboutHeroCms | null
}>

export default function AboutHero({ cms = null }: AboutHeroProps) {
  const t = useTranslations('AboutPage')
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' })

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext()
  }, [emblaApi])

  /**
   * `cms` comes from `getPublishedContentBlock`, so it is already published-only.
   * Preserve translation/static fallbacks for any partially-filled API payload.
   */
  const cmsEyebrow = capitalizeFirstLetter(cms?.eyebrow?.trim() ?? '')
  const cmsHeading = capitalizeFirstLetter(cms?.heading?.trim() ?? '')
  const cmsEyebrowVisible = hasVisibleRichText(cmsEyebrow)
  const cmsHeadingVisible = hasVisibleRichText(cmsHeading)
  const headingHighlight = capitalizeFirstLetter(cms?.headingHighlight?.trim())

  const renderedTeamMembers = teamMembers.map((fallback, index) => {
    const row = cms?.teamMembers?.[index]
    if (!row) return fallback

    const name = row.name?.trim()
    const role = row.role?.trim()
    const imageUrl = row.imageUrl?.trim()
    const resolvedImage = imageUrl ? resolveContentMediaUrl(imageUrl) : ''

    return {
      name: name && name.length > 0 ? name : fallback.name,
      title: role && role.length > 0 ? role : fallback.title,
      image:
        resolvedImage && resolvedImage.length > 0
          ? resolvedImage
          : fallback.image,
    }
  })

  return (
    <section className='bg-linear-to-b from-white to-[#EEF2F3] flex w-full justify-center pt-[30px] pb-[30px] md:pt-[40px] md:pb-[45px] lg:pt-[46px] lg:pb-[54px]'>
      <div className='w-full max-w-[1335px] mx-auto  px-5'>
        <div className='relative flex flex-col items-center overflow-hidden lg:flex-row gap-y-7.5'>
          <div className='flex w-full flex-col justify-center lg:w-1/2 '>
            {cmsEyebrowVisible ? (
              <div
                className='text-[18px] font-normal leading-[100%] text-black mb-3 about-hero-cms-eyebrow [&_p]:m-0 [&_p+p]:mt-1'
                dangerouslySetInnerHTML={{ __html: cmsEyebrow }}
              />
            ) : cmsEyebrow.length > 0 ? (
              <p className='text-[18px] font-normal leading-[100%] text-black mb-3'>
                {cmsEyebrow}
              </p>
            ) : (
              <p className='text-[18px] font-normal leading-[100%] text-black mb-3'>
                {t('title')}
              </p>
            )}
            <h1 className='max-w-[500px] text-[30px] sm:text-[32px] md:text-[40px] lg:text-[45px] xl:text-[50px] font-normal leading-[1.2] tracking-[-0.03em] text-black'>
              {cmsHeadingVisible ? (
                <>
                  <span
                    className='about-hero-cms-heading [&_p]:inline [&_p]:m-0 [&_p+p]:inline [&_p+p]:ml-2'
                    dangerouslySetInnerHTML={{ __html: cmsHeading }}
                  />
                  {headingHighlight ? (
                    <>
                      {' '}
                      <span className='text-[#ff063c]'>{headingHighlight}</span>
                    </>
                  ) : null}
                </>
              ) : cmsHeading.length > 0 ? (
                <>
                  {cmsHeading}
                  {headingHighlight ? (
                    <>
                      {' '}
                      <span className='text-[#ff063c]'>{headingHighlight}</span>
                    </>
                  ) : null}
                </>
              ) : (
                t.rich('description', {
                  brand: renderAboutDescriptionBrand,
                })
              )}
            </h1>
          </div>

          <div
            className='h-full w-full lg:w-1/2'
            aria-roledescription='carousel'
            aria-label={t('carouselLabel')}
          >
            <div className='overflow-hidden' ref={emblaRef}>
              <div className='flex gap-6'>
                {aboutHeroSlides.map(({ id: slideId, columns }) => (
                  <div key={slideId} className={SLIDE_GRID_CLASS}>
                    {columns.map((column, columnIndex) => (
                      <div
                        key={`${slideId}-col-${columnIndex}`}
                        className={column.columnClass}
                      >
                        {column.slots.map((slot, slotIndex) => {
                          const member = renderedTeamMembers[slot.memberIndex]
                          if (!member) return null

                          return (
                            <AboutTeamMemberCard
                              key={`${slideId}-${columnIndex}-${slotIndex}-${member.name}`}
                              member={member}
                              fallbackImage={
                                teamMembers[slot.memberIndex]?.image ??
                                member.image
                              }
                              heightClass={slot.heightClass}
                              caption={slot.caption}
                              hoverScale={slot.hoverScale}
                            />
                          )
                        })}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className='lg:absolute right-0 bottom-0 gap-[10px] z-20 flex  justify-end items-end w-full'>
            <CarouselNavButton direction='prev' onClick={scrollPrev} />
            <CarouselNavButton direction='next' onClick={scrollNext} />
          </div>
        </div>
      </div>
    </section>
  )
}
