'use client'

import menWithReview from '@/assets/images/men-with-review.png'
import useEmblaCarousel from 'embla-carousel-react'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'

// import TrustpilotRatingBadge from '@/components/trustpilot/TrustpilotRatingBadge'

type ReviewSlide = {
  id: string
  title: string
  body: string
  author: string
}

const REVIEW_SLIDES: readonly ReviewSlide[] = [
  {
    id: 'harris',
    title: 'Reliable service at affordable price',
    body: 'I have used mojoSim e-SIM in different corners of the World and they have been reliable.',
    author: '- Harris',
  },
  {
    id: 'sophia',
    title: 'Simple setup and instant connection',
    body: 'Setup took only a few minutes and connection was stable right after landing.',
    author: '- Sophia',
  },
  {
    id: 'james',
    title: 'Great value for frequent travel',
    body: 'Affordable plans and consistent speeds made my work trip much easier.',
    author: '- James',
  },
]

function ReviewSlideCard({ slide }: { slide: ReviewSlide }) {
  const [expanded, setExpanded] = useState(false)
  const isLong = slide.body.length > 80

  const displayBody =
    expanded || !isLong ? slide.body : slide.body.slice(0, 80) + '...'

  return (
    <div className=''>
      <div className='mb-[12px]'>
        <svg
          xmlns='http://www.w3.org/2000/svg'
          width='19'
          height='17'
          viewBox='0 0 19 17'
          fill='none'
        >
          <path
            d='M12.6875 16.3484C12.2068 16.3484 11.7458 16.1574 11.4059 15.8175C11.0659 15.4776 10.875 15.0166 10.875 14.5359V12.7234C10.875 8.02539 11.8302 4.1412 15.6709 0.302324C15.7535 0.212376 15.8535 0.140072 15.9649 0.089756C16.0762 0.0394421 16.1965 0.0121555 16.3187 0.00953865C16.4408 0.00692177 16.5622 0.0290318 16.6756 0.0745316C16.789 0.120033 16.892 0.187986 16.9785 0.274313C17.0649 0.360639 17.133 0.463552 17.1787 0.576868C17.2243 0.690185 17.2466 0.811564 17.2442 0.93371C17.2417 1.05586 17.2146 1.17625 17.1644 1.28765C17.1143 1.39904 17.0421 1.49915 16.9523 1.58195C14.4384 4.09408 13.3128 6.58445 12.8941 9.46995C13.3931 9.22407 13.9419 9.09632 14.4982 9.09658H16.3107C16.7914 9.09658 17.2524 9.28754 17.5923 9.62745C17.9322 9.96736 18.1232 10.4284 18.1232 10.9091V14.5341C18.1232 15.0148 17.9322 15.4758 17.5923 15.8157C17.2524 16.1556 16.7914 16.3466 16.3107 16.3466H12.6857L12.6875 16.3484ZM1.81248 16.3484C1.33178 16.3484 0.87076 16.1574 0.530851 15.8175C0.190941 15.4776 -1.71661e-05 15.0166 -1.71661e-05 14.5359V12.7234C-1.71661e-05 8.02539 0.95517 4.1412 4.79767 0.302324C4.87983 0.210415 4.97988 0.136236 5.09169 0.084322C5.20351 0.0324078 5.32474 0.00385475 5.44797 0.000404358C5.5712 -0.00304413 5.69384 0.0186863 5.80838 0.0642643C5.92293 0.109842 6.02697 0.178312 6.11414 0.265484C6.20131 0.352654 6.26978 0.456697 6.31536 0.57124C6.36094 0.685783 6.38267 0.808419 6.37922 0.93165C6.37577 1.05488 6.34721 1.17611 6.2953 1.28793C6.24339 1.39974 6.1692 1.49979 6.0773 1.58195C3.56336 4.09408 2.43779 6.58445 2.01911 9.46995C2.51807 9.22407 3.06692 9.09632 3.62317 9.09658H5.43567C5.91637 9.09658 6.37739 9.28754 6.7173 9.62745C7.05721 9.96736 7.24817 10.4284 7.24817 10.9091V14.5341C7.24817 15.0148 7.05721 15.4758 6.7173 15.8157C6.37739 16.1556 5.91637 16.3466 5.43567 16.3466L1.81248 16.3484Z'
            fill='black'
          />
        </svg>
      </div>
      <h3 className='font-semibold text-[14px] md:text-[16px] leading-[1.2] tracking-normal text-[#2C2D30] mb-[6px]'>
        {slide.title}
      </h3>
      <p className='font-normal text-[14px] md:text-[16px] leading-[1.2] tracking-normal text-[#2C2D30]'>
        {displayBody}{' '}
        {isLong && (
          <span
            className='cursor-pointer underline'
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Show less' : 'Read more'}
          </span>
        )}
      </p>
      <p className='mt-[14px] font-normal text-[14px] leading-[1.2] tracking-normal text-[#2C2D30]'>
        {slide.author}
      </p>
    </div>
  )
}

export default function TrustedTravelersSection() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' })
  const [selectedIndex, setSelectedIndex] = useState(0)

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    const next = emblaApi.selectedScrollSnap()
    setSelectedIndex(prev => (prev === next ? prev : next))
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on('select', onSelect)
    return () => {
      emblaApi.off('select', onSelect)
    }
  }, [emblaApi, onSelect])

  useEffect(() => {
    if (!emblaApi) return
    const interval = globalThis.setInterval(() => emblaApi.scrollNext(), 4500)
    return () => globalThis.clearInterval(interval)
  }, [emblaApi])

  return (
    <section className='w-full pb-10 md:pb-14 lg:pb-[100px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='bg-gradient-to-r from-[#DBF6FF] to-[#D8FEEC] rounded-[12px]  lg:rounded-[20px] py-[25px] lg:py-[40px] px-[20px] md:px-[30px] lg:px-[80px]'>
          <div className='flex flex-col-reverse md:flex-row h-full items-center gap-8'>
            <div className='w-full md:w-[48%]'>
              <div className='relative h-[240px] md:h-[328px] max-w-[390px] mx-auto w-full'>
                <Image
                  src={menWithReview}
                  alt='Traveler review illustration'
                  fill
                  className='object-contain object-left'
                  sizes='(max-width: 1314px) 48vw, 630px'
                />
              </div>
            </div>

            <div className='w-full md:w-[52%]'>
              <h2 className='font-normal text-[22px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-black mb-[10px]'>
                Many travelers trust us.
              </h2>

              {/* <TrustpilotRatingBadge reviewLinkClassName='text-black underline' /> */}

              <div className='mt-6 rounded-[8px] lg:rounded-[14px] bg-white p-[16px] lg:p-[24px]'>
                <div className='overflow-hidden' ref={emblaRef}>
                  <div className='flex'>
                    {REVIEW_SLIDES.map(slide => (
                      <div key={slide.id} className='min-w-0 flex-[0_0_100%]'>
                        <ReviewSlideCard slide={slide} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className='mt-4 flex items-center gap-2'>
                  {REVIEW_SLIDES.map((slide, index) => (
                    <button
                      key={slide.id}
                      type='button'
                      aria-label={`Go to review ${index + 1}`}
                      onClick={() => emblaApi?.scrollTo(index)}
                      className={`h-2 w-2 rounded-full transition-colors ${
                        selectedIndex === index
                          ? 'bg-[#6C6C6C]'
                          : 'bg-[#CECECE]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
