import type { ReactNode } from 'react'
import Image from 'next/image'
import UnlimitedIcon from '@/assets/icons/unlimitted.svg'
import RoamingIcon from '@/assets/icons/roaming.svg'
import SimIcon from '@/assets/icons/sim.svg'
import SettingIcon from '@/assets/icons/setting.svg'

import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { resolveContentMediaUrl } from '@/lib/published-content'
import FallbackImage from './FallbackImage'
import { HomeHighlightsCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

const descClassName =
  'font-normal text-base leading-[1.3] tracking-[0] text-center text-[#2C2D30] max-w-[285px]'

const fallbackDefs = [
  {
    icon: UnlimitedIcon,
    iconAlt: 'Unlimited',
    title: 'Unlimited data',
    description: 'Get unlimited data plans at multiple destinations.',
  },
  {
    icon: RoamingIcon,
    iconAlt: 'Roaming',
    title: 'No roaming charges',
    description: 'Travel and stay connected without roaming or surprise bills.',
  },
  {
    icon: SimIcon,
    iconAlt: 'SIM',
    title: 'Keep your physical SIM',
    description: 'Keep your local SIM card to receive calls.',
  },
  {
    icon: SettingIcon,
    iconAlt: 'Setting',
    title: 'Easy installation',
    description: 'Purchase and setup your eSIM in minutes.',
  },
] as const

function buildFeatureRows(cms: HomeHighlightsCms | null): {
  key: string
  icon: ReactNode
  title: string
  description: ReactNode
}[] {
  /**
   * `cms` comes from `getPublishedContentBlock`, which already returns only published entries.
   * Keep per-field fallbacks so legacy/static UX remains stable for partial payloads.
   */
  const rawItems = cms?.items
  const slice =
    Array.isArray(rawItems) && rawItems.length > 0 ? rawItems.slice(0, 4) : null

  if (!slice) {
    return fallbackDefs.map((f, i) => ({
      key: `fallback-${i}`,
      icon: <Image src={f.icon} alt={f.iconAlt} width={40} height={40} />,
      title: f.title,
      description: <p className={descClassName}>{f.description}</p>,
    }))
  }

  return slice.map((item, i) => {
    const fb = fallbackDefs[i] ?? fallbackDefs[0]
    const rawIcon = item.iconUrl?.trim() ?? ''
    const resolvedIcon = rawIcon ? resolveContentMediaUrl(rawIcon) : ''
    const icon =
      resolvedIcon.length > 0 ? (
        <FallbackImage
          src={resolvedIcon}
          fallbackSrc={fb.icon}
          alt={fb.iconAlt}
          width={40}
          height={40}
        />
      ) : (
        <Image src={fb.icon} alt={fb.iconAlt} width={40} height={40} />
      )

    const trimmedTitle = item.title?.trim() ?? ''
    const title = capitalizeFirstLetter(
      trimmedTitle.length >= 2 ? trimmedTitle : fb.title
    )

    const descRaw = capitalizeFirstLetter(item.description?.trim() ?? '')
    const description = hasVisibleRichText(descRaw) ? (
      <div
        className={`${descClassName} mx-auto features-cms-desc [&_p]:m-0 [&_p+p]:mt-2`}
        dangerouslySetInnerHTML={{ __html: descRaw }}
      />
    ) : descRaw.length > 0 ? (
      <p className={descClassName}>{descRaw}</p>
    ) : (
      <p className={descClassName}>{fb.description}</p>
    )

    return {
      key: `feature-${i}-${title.slice(0, 32)}`,
      icon,
      title,
      description,
    }
  })
}

type FeaturesProps = Readonly<{
  /** Published `homeHighlights` block; missing or invalid payload uses static features. */
  cms?: HomeHighlightsCms | null
}>

export default function Features({ cms = null }: FeaturesProps) {
  const rows = buildFeatureRows(cms)

  return (
    <section className='w-full bg-white py-14 md:py-18 lg:py-20'>
      <div className='max-w-[1335px] mx-auto  px-5'>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-14'>
          {rows.map(feature => (
            <div
              key={feature.key}
              className='group flex flex-col items-center text-center'
            >
              <div className='mb-4 flex items-center justify-center'>
                <div className='w-14 h-14 flex items-center justify-center'>
                  {feature.icon}
                </div>
              </div>
              <h3 className='font-semibold text-[18px] text-center text-black mb-[8px]'>
                {feature.title}
              </h3>
              {feature.description}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
