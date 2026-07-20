'use client'

import React, { useCallback, useRef, useState } from 'react'
import Image from 'next/image'
import type { StaticImageData } from 'next/image'

import blondeHairGirlPoster from '@/assets/images/blonde-hair-girl.png'
import blueTshirtMenPoster from '@/assets/images/blue-tshirt-men.png'
import orangeTshirtGirlPoster from '@/assets/images/orange-tshirt-girl.png'

import { resolveContentMediaUrl } from '@/lib/published-content'
import { hasVisibleRichText } from '@/lib/has-visible-rich-text'
import { AboutTeamTestimonialsCms } from '@/interfaces/public-content.interface'
import { capitalizeFirstLetter } from '@/utils/string'

type TestimonialVideo = {
  id: string
  posterAlt: string
  posterSrc: StaticImageData
  src?: string
}

const FALLBACK_VIDEOS: TestimonialVideo[] = [
  {
    id: 'blonde-hair-girl',
    posterAlt: 'Customer testimonial video poster',
    posterSrc: blondeHairGirlPoster,
  },
  {
    id: 'blue-tshirt-men',
    posterAlt: 'Customer testimonial video poster',
    posterSrc: blueTshirtMenPoster,
  },
  {
    id: 'orange-tshirt-girl',
    posterAlt: 'Customer testimonial video poster',
    posterSrc: orangeTshirtGirlPoster,
  },
]

type CmsItem = AboutTeamTestimonialsCms['items'][number]
type NormalizedCmsItem = {
  key: string
  rawUrl: string
  embedUrl: string | null
  legacyVideoSrc: string
}

function isPlayableCmsItem(item: NormalizedCmsItem): boolean {
  if (item.embedUrl) return true

  return Boolean(item.legacyVideoSrc) && !isProbablyYoutubeLink(item.rawUrl)
}

function normalizeCmsItem(
  item: CmsItem,
  index: number
): NormalizedCmsItem | null {
  const rawUrl = item.videoUrl?.trim() ?? ''
  if (!rawUrl) return null

  const embedUrl = getYoutubeEmbedUrl(rawUrl)
  const legacyVideoSrc =
    !embedUrl && rawUrl ? resolveContentMediaUrl(rawUrl) : ''

  return {
    key: `${rawUrl}-${String(index)}`,
    rawUrl,
    embedUrl,
    legacyVideoSrc,
  }
}

function PlayBadge() {
  return (
    <span className='absolute bottom-4 left-4 z-10 inline-flex h-[40px] w-[40px] items-center justify-center rounded-full border-2 border-white bg-white/40 sm:h-[50px] sm:w-[50px] md:h-[56px] md:w-[56px] lg:h-[64px] lg:w-[64px] pointer-events-none'>
      <svg
        xmlns='http://www.w3.org/2000/svg'
        width='16'
        height='19'
        viewBox='0 0 16 19'
        fill='none'
        aria-hidden
      >
        <path d='M0 0V19L16 9.5L0 0Z' fill='white' />
      </svg>
    </span>
  )
}

type YoutubeTestimonialCardProps = Readonly<{
  item: NormalizedCmsItem
  index: number
}>

function YoutubeTestimonialCard({ item, index }: YoutubeTestimonialCardProps) {
  if (!item.embedUrl) return null

  return (
    <iframe
      title={`YouTube testimonial ${String(index + 1)}`}
      src={`${item.embedUrl}?rel=0`}
      className='h-full w-full border-0'
      allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
      allowFullScreen
      referrerPolicy='strict-origin-when-cross-origin'
    />
  )
}

type LegacyVideoCardProps = Readonly<{
  src: string
  index: number
}>

function LegacyVideoCard({ src, index }: LegacyVideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  const handlePlay = useCallback(() => {
    if (playing) return

    setPlaying(true)
    void videoRef.current?.play()
  }, [playing])

  return (
    <div
      className={`relative h-full w-full ${playing ? '' : 'cursor-pointer'}`}
      role={playing ? undefined : 'button'}
      tabIndex={playing ? undefined : 0}
      onClick={playing ? undefined : handlePlay}
      onKeyDown={
        playing
          ? undefined
          : event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                handlePlay()
              }
            }
      }
      aria-label={
        playing ? undefined : `Play testimonial video ${String(index + 1)}`
      }
    >
      <video
        ref={videoRef}
        className='h-full w-full object-cover'
        playsInline
        preload='metadata'
        controls={playing}
        onClick={event => {
          if (playing) event.stopPropagation()
        }}
      >
        <source src={src} type='video/mp4' />
      </video>
    </div>
  )
}

type FallbackPosterCardProps = Readonly<{
  posterSrc: StaticImageData
  posterAlt: string
}>

function FallbackPosterCard({ posterSrc, posterAlt }: FallbackPosterCardProps) {
  return (
    <>
      <Image
        src={posterSrc}
        alt={posterAlt}
        fill
        className='object-cover'
        sizes='(max-width: 768px) 100vw, 33vw'
      />
      <PlayBadge />
    </>
  )
}

type DisplaySlot =
  | { kind: 'youtube'; item: NormalizedCmsItem }
  | { kind: 'legacy'; item: NormalizedCmsItem }
  | { kind: 'fallback'; video: TestimonialVideo }

function buildDisplaySlots(
  cms: AboutTeamTestimonialsCms | null | undefined
): DisplaySlot[] {
  const cmsEntries = Array.isArray(cms?.items) ? cms.items.slice(0, 3) : []

  if (cmsEntries.length === 0) {
    return FALLBACK_VIDEOS.map(video => ({ kind: 'fallback', video }))
  }

  return [0, 1, 2].map(index => {
    const fallback = FALLBACK_VIDEOS[index] ?? FALLBACK_VIDEOS[0]
    const cmsEntry = cmsEntries[index]
    if (!cmsEntry) {
      return { kind: 'fallback', video: fallback }
    }

    const normalized = normalizeCmsItem(cmsEntry, index)
    if (!normalized || !isPlayableCmsItem(normalized)) {
      return { kind: 'fallback', video: fallback }
    }

    if (normalized.embedUrl) {
      return { kind: 'youtube', item: normalized }
    }

    return { kind: 'legacy', item: normalized }
  })
}

function extractYoutubeVideoId(raw: string): string | null {
  const input = raw.trim()
  if (!input) return null

  try {
    const u = new URL(input)
    const host = u.hostname.replace(/^www\./, '').toLowerCase()

    if (host === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0] ?? ''

      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com'
    ) {
      if (u.pathname.startsWith('/embed/')) {
        const id = u.pathname.split('/')[2] ?? ''

        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null
      }
      if (u.pathname.startsWith('/shorts/')) {
        const id = u.pathname.split('/')[2] ?? ''

        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null
      }
      const v = u.searchParams.get('v')

      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v
    }
  } catch {
    return null
  }

  return null
}

function getYoutubeEmbedUrl(raw: string): string | null {
  const id = extractYoutubeVideoId(raw)

  return id ? `https://www.youtube.com/embed/${id}` : null
}

function isProbablyYoutubeLink(url: string): boolean {
  const t = url.trim().toLowerCase()

  return t.includes('youtube.com') || t.includes('youtu.be')
}

type HearItFromOurPeopleProps = Readonly<{
  cms?: AboutTeamTestimonialsCms | null
}>

export default function HearItFromOurPeople({
  cms = null,
}: HearItFromOurPeopleProps) {
  const displaySlots = buildDisplaySlots(cms)
  const title = capitalizeFirstLetter(cms?.title)
  const subtitle = capitalizeFirstLetter(cms?.subtitle)
  const useCmsTitle = hasVisibleRichText(title)
  const useCmsSubtitle = hasVisibleRichText(subtitle)

  return (
    <section className='w-full bg-white py-[60px] md:py-[80px] lg:py-[100px]'>
      <div className='w-full max-w-[1335px] mx-auto  px-5'>
        <div className='mx-auto max-w-[686px] text-center mb-[37px]'>
          {useCmsTitle ? (
            <h2
              className='text-[30px] font-normal leading-[1.1] tracking-[-0.02em] text-center text-black mb-2.5 hear-our-people-cms-title [&_p]:m-0 [&_p+p]:mt-2'
              dangerouslySetInnerHTML={{ __html: title! }}
            />
          ) : (
            <h2 className='text-[30px] font-normal leading-[1.1] tracking-[-0.02em] text-center text-black mb-2.5'>
              Hear it from our people
            </h2>
          )}
          {useCmsSubtitle ? (
            <div
              className='text-[16px] font-normal leading-[1.2] tracking-normal text-center text-[#2C2D30] hear-our-people-cms-subtitle [&_p]:m-0 [&_p+p]:mt-2'
              dangerouslySetInnerHTML={{ __html: subtitle! }}
            />
          ) : (
            <p className='text-[16px] font-normal leading-[1.2] tracking-normal text-center text-[#2C2D30]'>
              Who better to tell you about mojoSim than our own team? Hear us
              about how we work, our culture, and what makes this place special.
            </p>
          )}
        </div>

        <div className='grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5 w-full max-w-[958px] mx-auto'>
          {displaySlots.map((slot, index) => {
            const key = slot.kind === 'fallback' ? slot.video.id : slot.item.key

            return (
              <div className='md:col-span-4' key={key}>
                <div className='relative overflow-hidden rounded-[20px] bg-[#F3F4F6]'>
                  <div className='relative aspect-3/4 w-full'>
                    {slot.kind === 'youtube' ? (
                      <YoutubeTestimonialCard item={slot.item} index={index} />
                    ) : slot.kind === 'legacy' ? (
                      <LegacyVideoCard
                        src={slot.item.legacyVideoSrc}
                        index={index}
                      />
                    ) : slot.video.src ? (
                      <LegacyVideoCard src={slot.video.src} index={index} />
                    ) : (
                      <FallbackPosterCard
                        posterSrc={slot.video.posterSrc}
                        posterAlt={slot.video.posterAlt}
                      />
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
