import Image from 'next/image'
import { Link } from '@/i18n/routing'
import womanManSitting from '@/assets/images/woman-man-sitting.png'
import womanWithCalander from '@/assets/images/woman-with-calander.png'
import manSittingWithLaptop from '@/assets/images/man-sitting-with-laptop.png'

export default function Hero() {
  return (
    <section
      className='max-w-[1920px] mx-auto min-h-[730px] px-6 md:px-12 lg:px-24 flex flex-col lg:flex-row items-center justify-between py-16'
      style={{ marginTop: '0px' }}
    >
      {/* Left Column: Header Image or Text (User said text is in images, assuming card text only for now if no header image exists) */}
      <div className='w-full lg:w-[45%] flex flex-col space-y-8 z-10'>
        {/* Main heading still as text because I can't find a corresponding header image and the first prompt asked for font matching */}
        <div className='space-y-4'>
          <p className='text-[#374151] text-[15px] font-bold tracking-[0.05em] uppercase'>
            Discover our Monthly eSIM Data Plans
          </p>
          <h1 className='text-[44px] md:text-[56px] lg:text-[68px] font-extrabold text-[#111827] leading-[1.05] tracking-tight'>
            A <span className='text-[#FF004D]'>global data plan</span> for
            frequent travelers.
          </h1>
        </div>

        <div className='space-y-2'>
          <p className='text-[#4B5563] text-[18px] md:text-[20px] font-semibold leading-[1.4] max-w-[550px]'>
            Monthly global data plans that keep you connected anywhere, anytime.
          </p>
          <p className='text-[#4B5563] text-[18px] md:text-[20px] font-semibold leading-[1.4]'>
            Starting from €45.95/month, cancel anytime.
          </p>
        </div>

        <Link
          href='/destinations'
          className='w-fit bg-[#00AB89] hover:bg-[#00967D] text-white font-extrabold text-[18px] px-12 py-5 rounded-[12px] transition-all duration-300 transform hover:-translate-y-1 shadow-[0_10px_20px_-5px_rgba(0,171,137,0.3)] hover:shadow-xl active:scale-95 mt-4 text-center no-underline inline-block'
        >
          Get connected now
        </Link>
      </div>

      {/* Right Column: Dynamic Feature Images (User says text is inside these images) */}
      <div className='w-full lg:w-[55%] relative min-h-[600px] lg:min-h-[700px] mt-24 lg:mt-0 flex flex-col justify-center items-center lg:items-end'>
        {/* Top Feature Image */}
        <div className='lg:absolute top-0 right-[20%] transition-transform duration-700 hover:scale-105 mb-8 lg:mb-0'>
          <div className='relative w-[300px] h-[150px] md:w-[480px] md:h-[200px] drop-shadow-xl'>
            <Image
              src={womanManSitting}
              alt='Global Coverage'
              fill
              className='object-contain'
              priority
            />
          </div>
        </div>

        {/* Middle Feature Image (Further Right) */}
        <div className='lg:absolute top-[35%] lg:right-[0%] transition-transform duration-700 hover:scale-105 mb-8 lg:mb-0'>
          <div className='relative w-[300px] h-[150px] md:w-[480px] md:h-[200px] drop-shadow-xl'>
            <Image
              src={womanWithCalander}
              alt='Total Flexibility'
              fill
              className='object-contain'
            />
          </div>
        </div>

        {/* Bottom Feature Image (Back to center) */}
        <div className='lg:absolute bottom-0 right-[15%] transition-transform duration-700 hover:scale-105'>
          <div className='relative w-[300px] h-[150px] md:w-[480px] md:h-[200px] drop-shadow-xl'>
            <Image
              src={manSittingWithLaptop}
              alt='All Devices'
              fill
              className='object-contain'
            />
          </div>
        </div>
      </div>
    </section>
  )
}
