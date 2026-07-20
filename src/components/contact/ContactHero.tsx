import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import contactHeroImg from '@/assets/images/contact-us-image.png'
import FallbackImage from '@/components/home/FallbackImage'
import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { resolveContentMediaUrl } from '@/lib/published-content'
import { ContactHeroCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

type ContactHeroProps = Readonly<{
  /** Published `contactHero` block; missing or failed fetch uses translations + default image. */
  cms?: ContactHeroCms | null
}>

export default async function ContactHero({ cms = null }: ContactHeroProps) {
  const t = await getTranslations('ContactHero')

  const title = capitalizeFirstLetter(cms?.title)
  const description = capitalizeFirstLetter(cms?.description)
  const useTitle = hasVisibleRichText(title)
  const useDescription = hasVisibleRichText(description)
  const heroUrl = cms?.media?.heroImageUrl?.trim()
  const resolvedHeroSrc = heroUrl ? resolveContentMediaUrl(heroUrl) : ''

  return (
    <section className='pt-[25px] pb-[30px] md:pt-[30px] lf:pt-[50px] md:pb-[62px]'>
      <div className='mx-auto w-full max-w-[1335px] px-5'>
        <div className='mx-auto flex w-full flex-col items-center text-center'>
          <div className='relative h-[228px] w-[294px] max-w-full shrink-0 mb-[18px] sm:mb-[22px] md:mb-[27px]'>
            {resolvedHeroSrc ? (
              <FallbackImage
                src={resolvedHeroSrc}
                fallbackSrc={contactHeroImg}
                alt={t('imageAlt')}
                fill
                className='object-contain'
                sizes='334px'
                priority
              />
            ) : (
              <Image
                src={contactHeroImg}
                alt={t('imageAlt')}
                fill
                className='object-contain'
                sizes='334px'
                priority
              />
            )}
          </div>

          {useTitle ? (
            <h1
              className='font-normal text-[28px] md:text-[32px] lg:text-[40px] leading-[1.2] tracking-[-0.03em] text-center mb-[6px] contact-hero-cms-title [&_p]:m-0 [&_p+p]:mt-1'
              dangerouslySetInnerHTML={{ __html: title! }}
            />
          ) : (
            <h1 className='font-normal text-[28px] md:text-[32px] lg:text-[40px] leading-[1.2] tracking-[-0.03em] text-center mb-[6px]'>
              {t('title')}
            </h1>
          )}
          {useDescription ? (
            <div
              className='font-normal text-[16px] lg:text-[18px] leading-[1.2] tracking-normal text-center text-black contact-hero-cms-description [&_p]:m-0 [&_p+p]:mt-2'
              dangerouslySetInnerHTML={{ __html: description! }}
            />
          ) : (
            <p className='font-normal text-[16px] lg:text-[18px] leading-[1.2] tracking-normal text-center text-black'>
              {t('subtitle')}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
