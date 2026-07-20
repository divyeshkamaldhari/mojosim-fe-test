import FallbackImage from '@/components/home/FallbackImage'

import type {
  AboutHeroCaptionSize,
  AboutTeamMember,
} from '@/constants/aboutTeam'

const CAPTION_STYLES = {
  default: {
    padding: 'p-4',
    name: 'text-sm',
    title: 'text-[10px]',
  },
  compact: {
    padding: 'p-3',
    name: 'text-[12px]',
    title: 'text-[9px]',
  },
} as const

export default function AboutTeamMemberCard({
  member,
  fallbackImage,
  heightClass,
  caption,
  hoverScale = false,
}: Readonly<{
  member: AboutTeamMember
  fallbackImage?: AboutTeamMember['image']
  heightClass: string
  caption: AboutHeroCaptionSize
  hoverScale?: boolean
}>) {
  const cap = CAPTION_STYLES[caption]
  const imageFallback = fallbackImage ?? member.image

  return (
    <div
      className={`relative overflow-hidden rounded-[14px] group ${heightClass}`}
    >
      <FallbackImage
        src={member.image}
        fallbackSrc={imageFallback}
        alt={`${member.name}, ${member.title}`}
        fill
        className={`object-cover ${hoverScale ? 'transition-transform duration-300' : ''}`}
        sizes='(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 100vw'
      />
      <div className={`absolute inset-x-0 z-[1] bottom-0 ${cap.padding}`}>
        <p
          className={`text-[20px] font-normal leading-[1.2] tracking-[-0.02em] text-white ${cap.name}`}
        >
          {member.name}
        </p>
        <p
          className={`text-[14px] font-normal leading-[1.2] tracking-normal text-white ${cap.title}`}
        >
          {member.title}
        </p>
      </div>
      <div className='absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_60.33%,rgba(0,0,0,0.8)_100%)]'></div>
    </div>
  )
}
