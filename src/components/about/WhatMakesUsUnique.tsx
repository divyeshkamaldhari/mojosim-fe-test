'use client'

import React from 'react'
import Image from 'next/image'

import makeUsImg from '@/assets/images/make-us.png'
import greenLeafsImg from '@/assets/images/green-leafs.png'
import customerSupportIcon from '@/assets/icons/customer-support.svg'
import networkIcon from '@/assets/icons/network.svg'
import Link from 'next/link'

type FeatureCard = {
  title: string
  description: string
  iconSrc: string
  iconAlt: string
}

const FEATURES: FeatureCard[] = [
  {
    title: 'Customer support always has your back',
    description:
      'Our support team is available 24/7 to keep your travels smooth and stress-free. Among travelers, we help each other out.',
    iconSrc: customerSupportIcon,
    iconAlt: 'Customer support icon',
  },
  {
    title: 'We connect you with the best experience',
    description:
      'We want to help you enjoy traveling without losing connection to family, friends, or social media. Explore the world with peace of mind.',
    iconSrc: networkIcon,
    iconAlt: 'Network icon',
  },
]

export default function WhatMakesUsUnique() {
  return (
    <section className='w-full bg-white'>
      <div className='w-full max-w-[1335px] mx-auto  px-5'>
        <h2 className='text-[30px] font-normal leading-[100%] tracking-[-0.02em] text-center text-black mb-6 md:mb-8 lg:mb-10'>
          What makes us unique
        </h2>

        <div className='grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-4 lg:gap-7.5'>
          {/* Left: image card */}
          <div className='md:col-span-4'>
            <div className='relative overflow-hidden rounded-[20px] h-full'>
              <div className='relative aspect-[4/5] w-full h-full'>
                <Image
                  src={makeUsImg}
                  alt='Team working together'
                  fill
                  className='object-cover'
                  sizes='(min-width: 1024px) 34vw, 100vw'
                  priority={false}
                />
              </div>

              <div className='absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_63.85%,#000000_100%)]'></div>

              <div className='absolute inset-x-0 bottom-0 p-6'>
                <p className='text-[18px] lg:text-[24px] font-normal leading-[1.2] tracking-[-0.02em] text-white mb-1.5'>
                  We enjoy what we do
                </p>
                <p className='text-[16px] font-normal leading-[1.2] tracking-normal text-white'>
                  Lorem Ipsum is simply dummy text of the printing and
                  typesetting industry. Lorem Ipsum has been the industry's
                  standard dummy text.
                </p>
              </div>
            </div>
          </div>

          {/* Middle: two feature cards */}
          <div className='md:col-span-4'>
            <div className='flex h-full flex-col gap-4 lg:gap-[30px]'>
              {FEATURES.map(card => (
                <div
                  key={card.title}
                  className='border border-[#DEDEDE] rounded-[10px] p-[30px] bg-white'
                >
                  <div className='flex flex-col items-start gap-4'>
                    <Image
                      src={card.iconSrc}
                      alt={card.iconAlt}
                      width={32}
                      height={32}
                      className='shrink-0'
                    />
                    <h3 className='text-[16px] sm:text-[18px] md:text-[20px] lg:text-[24px] font-normal leading-[1.2] tracking-[-0.02em] text-[#2C2D30] mb-3'>
                      {card.title}
                    </h3>
                  </div>
                  <p className='text-[14px] lg:text-[16px] font-normal leading-[1.2] tracking-normal text-[#2C2D30]'>
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: sustainability card */}
          <div className='md:col-span-4'>
            <div className='relative h-full overflow-hidden bg-[linear-gradient(90deg,#DBF6FF_0%,#D8FEEC_100%)] p-[15px] md:p-[20px] lg:p-[30px] rounded-[12px] lg:rounded-[20px]'>
              <p className='text-[24px] font-normal leading-[1.2] tracking-[-0.02em] text-black mb-1.5'>
                We are committed to sustainability
              </p>
              <p className='text-[16px] font-normal leading-[1.2] tracking-normal text-[#2C2D30] mb-[12px]'>
                Lorem Ipsum is simply dummy text of the printing and typesetting
                industry. Lorem Ipsum has been the industry's standard dummy
                text.
              </p>
              <Link
                href='/'
                className='text-[16px] font-normal leading-[100%] tracking-normal text-[#2C2D30] underline hover:text-primary transition-colors'
              >
                Learn more
              </Link>

              <div className='pointer-events-none hidden md:block absolute -bottom-2 right-2 h-full md:h-[220px] w-full  md:h-[340px]'>
                <Image
                  src={greenLeafsImg}
                  alt='Leaf illustration'
                  fill
                  className='object-contain'
                  sizes='(min-width: 1024px) 22vw, 60vw'
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
