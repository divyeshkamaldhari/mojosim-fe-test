import manWithMobile from '@/assets/images/man-with-mobile.png'
import AppleIcon from '@mui/icons-material/Apple'
import { useTranslations } from 'next-intl'
import Image from 'next/image'

export default function AppDownloadSection() {
  const t = useTranslations('AppDownload')

  return (
    <section className='w-full py-[32px] md:py-[56px] lg:py-[72px] xl:py-[80px]'>
      <div className='w-full max-w-[1335px] mx-auto px-5'>
        <div className='bg-gradient-to-r from-[#DBF6FF] to-[#D8FEEC] rounded-[20px] py-[24px] px-[16px] md:py-[40px] md:pb-0 md:px-[40px] lg:py-[60px] lg:px-[60px] xl:px-[80px] pb-0 relative flex flex-col md:flex-row items-center justify-between md:min-h-[300px]'>
          {/* Decorative Background Elements */}
          {/* <div className='absolute top-0 right-0 w-[40%] h-full bg-white/20 blur-[100px] pointer-events-none' /> */}

          {/* Left Side: Content */}
          <div className='flex flex-col max-w-[550px] z-10 pb-[20px] md:pb-[26px] lg:pb-[30px] xl:pb-[35px]'>
            {/* <div className='inline-flex items-center space-x-2 px-4 py-1.5 bg-white/50 rounded-full mb-8 border border-white/80 w-fit'>
            <span className='w-2 h-2 bg-primary rounded-full animate-pulse' />
            <span className='text-gray-900 text-[12px] font-extrabold uppercase tracking-widest'>
              Mobile Experience
            </span>
          </div> */}

            <h2 className='font-normal text-[24px] leading-[32px] md:text-[32px] md:leading-[40px] lg:text-[40px] lg:leading-[48px] tracking-[-0.02em] text-black mb-[15px]'>
              {t('title')}
            </h2>

            <div className='flex flex-wrap gap-5'>
              <a
                href='#'
                target='_blank'
                rel='noopener noreferrer'
                className='cursor-pointer flex items-center gap-[10px] rounded-[10px] bg-black text-white py-[10px] px-[24px] hover:opacity-90 transition-opacity no-underline'
              >
                <AppleIcon sx={{ fontSize: 26 }} />
                <div className='flex flex-col items-start leading-tight'>
                  {/* <span className='text-[10px] uppercase font-bold opacity-70 tracking-wider mb-0.5'>
                  Download on the
                </span> */}
                  <span className='font-semibold text-[15px] leading-[100%]'>
                    {t('appStore')}
                  </span>
                </div>
              </a>
              <a
                href='#'
                target='_blank'
                rel='noopener noreferrer'
                className='cursor-pointer flex items-center gap-[10px] rounded-[10px] bg-black text-white py-[4px] px-[24px] hover:opacity-90 transition-opacity no-underline'
              >
                <div className='w-9 h-9 flex items-center justify-center'>
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    width='24'
                    height='24'
                    viewBox='0 0 24 24'
                    fill='none'
                  >
                    <g clipPath='url(#clip0_81_470)'>
                      <path
                        d='M5.23825 0.383825C4.2993 -0.135145 3.19686 -0.123146 2.26392 0.391325L13.1983 10.4783L16.8716 6.80496L5.23825 0.383825Z'
                        fill='white'
                      />
                      <path
                        d='M1.17071 1.42334C0.903724 1.85982 0.750732 2.35929 0.750732 2.88876V21.1067C0.750732 21.6197 0.890225 22.1087 1.14221 22.5361L12.1381 11.5403L1.17071 1.42334Z'
                        fill='white'
                      />
                      <path
                        d='M21.7419 9.49296L18.2381 7.55957L14.3008 11.4953L19.126 15.9456L21.7434 14.5012C22.6853 13.9792 23.2493 13.0433 23.2493 11.9963C23.2478 10.9494 22.6853 10.0134 21.7419 9.49296Z'
                        fill='white'
                      />
                      <path
                        d='M13.2405 12.5571L2.2146 23.583C2.69307 23.856 3.21804 24 3.74601 24C4.25598 24 4.76896 23.871 5.23843 23.6115L17.7432 16.7104L13.2405 12.5571Z'
                        fill='white'
                      />
                    </g>
                    <defs>
                      <clipPath id='clip0_81_470'>
                        <rect width='24' height='24' fill='white' />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
                <div className='flex flex-col items-start leading-tight'>
                  {/* <span className='text-[10px] uppercase font-bold opacity-70 tracking-wider mb-0.5'>
                  Get it on
                </span> */}
                  <span className='font-semibold text-[15px] leading-[100%]'>
                    {t('googlePlay')}
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* Right Side: Image */}
          <div className='relative w-full md:w-[700px] h-[335px] flex items-end justify-center md:justify-end'>
            <div className='md:absolute md:bottom-[18px] right-0 w-full max-w-[390px] h-[100%]'>
              <Image
                src={manWithMobile}
                alt='Man holding mobile app'
                fill
                className='object-contain'
                priority
                quality={100}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
