'use client'
import React from 'react'
import Image from 'next/image'
import { Link } from '@/i18n/routing'

// Images
import handHoldingPhone from '@/assets/images/hand-holding-phone.png'
import logoIcon from '@/assets/images/logo-icon.png'
import checkIcon from '@/assets/icons/check-icon.svg'

const AlwaysOnHighlight = () => {
  return (
    <section className='w-full bg-white pb-[40px] sm:pb-[48px] md:pb-[55px] lg:pb-[60px] flex flex-col items-center'>
      <div className='w-full max-w-[1335px] mx-auto  px-5'>
        {/* Background Card */}
        <div className='bg-[linear-gradient(90deg,_#FFEAF2_0%,_#FBE9E2_100%)] rounded-[20px] relative min-h-[392px] flex items-center'>
          {/* Background Logo Icon (Top Right Overlap) */}
          <div className='absolute md:w-[90px] md:h-[90px] lg:w-[120px] lg:h-[120px] top-[-30px] right-[62px] hidden md:block'>
            <Image
              src={logoIcon}
              alt='logo-icon'
              width={240}
              height={240}
              className='object-contain'
            />
          </div>

          <div className='flex flex-col lg:flex-row w-full h-full pt-[40px] px-[20px] sm:pt-[48px] sm:px-[30px] md:pt-[55px] md:px-[35px] lg:pt-[61px] lg:px-[50px] relative z-10 text-center lg:text-left'>
            {/* Left Content */}
            <div className='w-full lg:w-[60%] flex flex-col justify-center items-center lg:items-start pb-[70px]'>
              <span className='font-normal text-[16px] md:text-[18px] lg:text-[20px] leading-[100%] tracking-[-0.02em] text-[#FF063C] mb-[8px]'>
                Included in all plans
              </span>
              <h2 className='font-normal text-[28px]  md:text-[32px] lg:text-[40px] leading-[1.2] tracking-[-0.02em] text-black mb-[6px]'>
                Always On: You will never get disconnected again
              </h2>
              <p className='font-normal text-[16px] leading-[1.2] tracking-[0em] text-[#2C2D30] mb-4'>
                As an Holafly customer you will always have a 1GB emergency plan
                to avoid stress
              </p>

              <div className='flex flex-col md:flex-row gap-4 mb-[22px] text-left w-full lg:w-fit'>
                {[
                  '1GB of data every month, for free',
                  'Coverage in over 70 countries',
                  'Cost-free forever',
                ].map(item => (
                  <div key={item} className='flex items-center gap-2'>
                    <div className='shrink-0'>
                      <Image
                        src={checkIcon}
                        alt='check'
                        width={22}
                        height={22}
                        className='object-contain'
                      />
                    </div>
                    <span className='font-normal text-[15px] leading-[100%] tracking-[0em] text-[#2C2D30]'>
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                href='/destinations'
                className='inline-flex items-center justify-center bg-[#00b093] hover:bg-[#00967D] text-white font-semibold text-[15px] leading-[1.2] rounded-[10px] w-full max-w-[226px] py-[17px] px-[16px] transition-all'
              >
                Discover Always On
              </Link>
            </div>

            {/* Right Content: Hand Holding Phone */}
            <div className='hidden lg:flex w-full lg:w-[40%] items-end justify-center relative'>
              <div className='absolute md:right-[15%] xl:right-[25%] left-auto w-full max-w-[295px] h-[376px] bottom-0'>
                <Image
                  src={handHoldingPhone}
                  alt='Always On Hand'
                  fill
                  className='object-contain'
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

export default AlwaysOnHighlight
