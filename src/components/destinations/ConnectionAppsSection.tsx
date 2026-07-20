'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'

import whatsappIcon from '@/assets/icons/whatsapp-icon.svg'
import instagramIcon from '@/assets/icons/instagram-icon.svg'
import tiktokIcon from '@/assets/icons/tiktok-icon.svg'
import googleMapIcon from '@/assets/icons/google-map-icon.svg'
import uberIcon from '@/assets/icons/uber-icon.svg'
import facebookIcon from '@/assets/icons/facebook-icon.svg'
import spotifyIcon from '@/assets/icons/spotify-icon.svg'
import airbnbIcon from '@/assets/icons/airbnb-icon.svg'
import gmailIcon from '@/assets/icons/gmail-icon.svg'

const LEFT_LIST = [
  { icon: whatsappIcon, textKey: 'left.point1' },
  { icon: instagramIcon, textKey: 'left.point2' },
  { icon: tiktokIcon, textKey: 'left.point3' },
  { icon: googleMapIcon, textKey: 'left.point4' },
]

const RIGHT_APPS = [
  { icon: uberIcon, alt: 'Uber' },
  { icon: facebookIcon, alt: 'Facebook' },
  { icon: spotifyIcon, alt: 'Spotify' },
  { icon: airbnbIcon, alt: 'Airbnb' },
  { icon: gmailIcon, alt: 'Gmail' },
]

export default function ConnectionAppsSection() {
  const t = useTranslations('DestinationConnection')

  return (
    <section className='w-full'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <h2 className='text-center font-normal text-[22px] md:text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black mb-[20px]'>
          {t('title')}
        </h2>

        <div className='grid md:grid-cols-2 gap-[20px] md:gap-[24px] lg:gap-[30px]'>
          <div className='bg-[#E7F5FA] py-[30px] px-[20px] sm:py-[40px] md:px-[30px] md:py-[52px] lg:px-[50px] rounded-[12px] md:rounded-[20px] md:h-fill'>
            <ul className='space-y-4'>
              {LEFT_LIST.map(item => (
                <li key={item.textKey} className='flex items-center gap-3'>
                  <Image src={item.icon} alt='' width={24} height={24} />
                  <span className='font-normal text-[14px] md:text-[16px] leading-none tracking-normal text-[#2C2D30]'>
                    {t(item.textKey)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className='bg-[#F4EDE2] py-[30px] px-[20px] md:py-[40px] sm:px-[30px] lg:py-[52px] md:px-[50px] rounded-[12px] md:rounded-[20px] md:h-fill'>
            <h3 className='font-normal text-[20px] md:text-[22px]  lg:text-[26px] leading-none tracking-[-0.02em] mb-[12px]'>
              {t('right.title')}
            </h3>
            <p className='font-normal text-[16px] leading-[1.2] tracking-normal text-[#2C2D30]'>
              {t('right.description')}
            </p>

            <div className='mt-5 flex items-center gap-3'>
              {RIGHT_APPS.map(app => (
                <Image
                  key={app.alt}
                  src={app.icon}
                  alt={app.alt}
                  width={44}
                  height={44}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
