import type { StaticImageData } from 'next/image'

import jamesMiller from '@/assets/images/james-miller.png'
import michaelDavis from '@/assets/images/michael-davis.png'
import sophiaGarcia from '@/assets/images/sophia-garcia.png'
import oliviaSmith from '@/assets/images/olivia-smith.png'
import emmaJohnson from '@/assets/images/emma-jhonshon.png'
import robertWilson from '@/assets/images/robert-wilson.png'
import isabellaMartinez from '@/assets/images/isabella-martinez.png'

export type AboutTeamMember = {
  name: string
  title: string
  image: StaticImageData | string
}

export const teamMembers: AboutTeamMember[] = [
  {
    name: 'James Miller',
    title: 'Customer Experience Coordinator',
    image: jamesMiller,
  },
  {
    name: 'Michael Davis',
    title: 'UI Designer',
    image: michaelDavis,
  },
  {
    name: 'Sophia Garcia',
    title: 'Content Manager',
    image: sophiaGarcia,
  },
  {
    name: 'Emma Johnson',
    title: 'eSIM Marketing Manager',
    image: emmaJohnson,
  },
  {
    name: 'Robert Wilson',
    title: 'Growth Specialist',
    image: robertWilson,
  },
  {
    name: 'Olivia Smith',
    title: 'Digital Account Executive',
    image: oliviaSmith,
  },
  {
    name: 'Isabella Martinez',
    title: 'Traditional Content Writer',
    image: isabellaMartinez,
  },
  {
    name: 'David Chen',
    title: 'Fullstack Developer',
    image: jamesMiller,
  },
  {
    name: 'Sarah Parker',
    title: 'Product Owner',
    image: emmaJohnson,
  },
  {
    name: 'Lucas Berg',
    title: 'Senior Architect',
    image: michaelDavis,
  },
  {
    name: 'Mia Wong',
    title: 'QA Lead',
    image: oliviaSmith,
  },
]

export type AboutHeroCaptionSize = 'default' | 'compact'

export type AboutHeroCardSlot = {
  memberIndex: number
  heightClass: string
  caption: AboutHeroCaptionSize
  hoverScale?: boolean
}

export type AboutHeroColumn = {
  columnClass: string
  slots: AboutHeroCardSlot[]
}

export type AboutHeroSlide = {
  id: string
  columns: AboutHeroColumn[]
}

/** Masonry columns per carousel slide; `memberIndex` maps into `teamMembers`. */
export const aboutHeroSlides: AboutHeroSlide[] = [
  {
    id: 'about-hero-team-core',
    columns: [
      {
        columnClass: 'flex flex-col gap-[14px]',
        slots: [
          {
            memberIndex: 0,
            heightClass: 'h-[208px]  lg:h-[300px]',
            caption: 'default',
            hoverScale: true,
          },
          {
            memberIndex: 3,
            heightClass: 'h-[187px] lg:h-[232px]',
            caption: 'default',
            hoverScale: true,
          },
        ],
      },
      {
        columnClass: 'flex flex-col gap-[14px]',
        slots: [
          {
            memberIndex: 1,
            heightClass: 'h-[140px]  lg:h-[160px]',
            caption: 'compact',
            hoverScale: true,
          },
          {
            memberIndex: 2,
            heightClass: 'h-[120px]  lg:h-[180px]',
            caption: 'compact',
            hoverScale: true,
          },
          {
            memberIndex: 4,
            heightClass: 'h-[120px]  lg:h-[180px]',
            caption: 'compact',
            hoverScale: true,
          },
        ],
      },
      {
        columnClass:
          'grid grid-cols-2 last:col-span-2 md:last:col-span-1 md:flex flex-col gap-4 w-full',
        slots: [
          {
            memberIndex: 5,
            heightClass: 'h-[180px] md:h-[196px] lg:h-[253px]',
            caption: 'default',
            hoverScale: true,
          },
          {
            memberIndex: 6,
            heightClass: 'h-[180px] md:h-[196px] lg:h-[209px]',
            caption: 'default',
            hoverScale: true,
          },
        ],
      },
    ],
  },
  {
    id: 'about-hero-team-extended',
    columns: [
      {
        columnClass: 'flex flex-col gap-[14px] h-full',
        slots: [
          {
            memberIndex: 7,
            heightClass: 'h-[208px] lg:h-[300px]',
            caption: 'default',
          },
          {
            memberIndex: 8,
            heightClass: 'h-[187px] lg:h-[232px]',
            caption: 'default',
          },
        ],
      },
      {
        columnClass: 'flex flex-col gap-[14px] h-full',
        slots: [
          {
            memberIndex: 9,
            heightClass: 'h-[140px] lg:h-[160px]',
            caption: 'compact',
          },
        ],
      },
      {
        columnClass:
          'grid grid-cols-2 last:col-span-2 md:last:col-span-1 md:flex flex-col gap-4 w-full',
        slots: [
          {
            memberIndex: 10,
            heightClass: 'h-[180px] md:h-[196px] lg:h-[253px]',
            caption: 'default',
          },
        ],
      },
    ],
  },
]
