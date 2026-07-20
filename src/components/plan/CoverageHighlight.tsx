'use client'
import React from 'react'
import Image from 'next/image'
import { PATH_LIST } from '@/constants/pathlist'
import { Link } from '@/i18n/routing'

// Image
import globalMap from '@/assets/images/global-map.png'

const CoverageHighlight = () => {
  return (
    <section className='w-full bg-white  flex flex-col items-center overflow-hidden'>
      <div className='w-full max-w-[1335px] mx-auto  px-5'>
        {/* Background Card */}
        <div className='bg-gradient-to-r from-[#DBF6FF] to-[#D8FEEC] rounded-[12px] lg:rounded-[20px] py-[18px] pr-[20px] pl-[20px] sm:pr-[30px] sm:pl-[40px] md:pr-[45px] md:pl-[40px] lg:pr-[40px] lg:pl-[75px] min-h-[391px]'>
          <div className='flex flex-col-reverse md:flex-row items-center w-full h-full relative z-10 md:gap-[30px]'>
            {/* Left Content: Global Map */}
            <div className='w-full flex justify-center lg:justify-start'>
              <div className='relative h-[360px] w-full max-w-[510px]'>
                <Image
                  src={globalMap}
                  alt='Global Coverage Map'
                  fill
                  className='object-contain'
                  priority
                />
              </div>
            </div>

            {/* Right Content: Text & CTA */}
            <div className='py-[20px] pb-0 md:py-[40px] w-full max-w-[590px] flex flex-col justify-center text-center md:text-left items-center lg:items-start'>
              <span className='font-normal text-[16px] md:text-[18px] lg:text-[20px] leading-[100%] tracking-[-0.02em] text-[#FF063C] mb-[8px]'>
                Connect freely
              </span>
              <h2 className='font-normal text-[28px]  md:text-[32px] lg:text-[40px] leading-[1.2] tracking-[-0.02em] text-black mb-[6px]'>
                Coverage in 160+ destinations.
                <br className='hidden md:block' />
                One eSIM.
              </h2>
              <p className='font-normal text-[14px] md:ext-[16px] leading-[1.2] tracking-[0em] text-[#2C2D30] mb-[15px]'>
                Eliminate roaming fees and access seamless global connectivity.
                Stay connected anywhere in the world with just one eSIM.
              </p>

              <Link
                href={PATH_LIST.DESTINATIONS}
                className='w-full sm:w-fit bg-[#FF063C] hover:bg-[#E00536] text-white font-bold px-10 py-4 rounded-[12px] text-[16px] transition-colors text-center no-underline'
              >
                See plans
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CoverageHighlight
