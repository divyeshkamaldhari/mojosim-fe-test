'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import ReactCountryFlag from 'react-country-flag'
import CircularProgress from '@mui/material/CircularProgress'
import { Link } from '@/i18n/routing'
import { API_CONFIG } from '@/config/api.config'
import { PATH_LIST } from '@/constants/pathlist'
import {
  countryNameToSlug,
  REGION_URL_PREFIX,
  slugifyDestinationName,
} from '@/utils/destinationSlug'
import { useAvailableDestinationsByType } from '@/components/shared/AvailableDestinationsProvider'
import { useResolvedCountry } from '@/components/shared/ResolvedCountryProvider'
import { moveResolvedCountryFirst } from '@/utils/resolvedCountry'

const TABS = ['Countries', 'Regions', 'Global'] as const
type HomeDestinationsTab = (typeof TABS)[number]

const PREVIEW_DESTINATION_COUNT = 4

type LocalDestinationRow = Readonly<{
  country_code: string | null
  country_name: string | null
  flag_url?: string | null
}>

type RegionDestinationRow = Readonly<{
  region_name: string | null
  flag_url?: string | null
}>

function normalizeCountryCodeForFlag(code: string): string {
  const upper = code.trim().toUpperCase()
  return upper === 'UK' ? 'GB' : upper
}

function resolveFlagSrc(url: string): string {
  const trimmed = url.trim()

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }

  try {
    const api = new URL(API_CONFIG.BASE_URL)

    return new URL(trimmed, `${api.origin}/`).toString()
  } catch {
    return trimmed
  }
}

export default function Destinations({
  title = 'Where are you traveling next?',
  description = 'Choose your destination first, then a data plan according to your needs.',
}: Readonly<{
  title?: string
  description?: string
}>) {
  const { data: availableByType, isLoading: availableLoading } =
    useAvailableDestinationsByType()

  const { resolveCountryCode } = useResolvedCountry()

  const resolvedCountryCode = resolveCountryCode(null)

  const [activeTab, setActiveTab] = useState<HomeDestinationsTab>('Countries')

  const [listExpanded, setListExpanded] = useState(false)

  // Scroll reference
  const sectionRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    setListExpanded(false)
  }, [activeTab])

  const localRows = availableByType.local as LocalDestinationRow[]
  const regionalRows = availableByType.regional as RegionDestinationRow[]
  const globalRows = availableByType.global as RegionDestinationRow[]

  const loading = availableLoading

  const activeCards = useMemo(() => {
    if (activeTab === 'Countries') {
      const countryCards = localRows.map((row, index) => {
        const code = row.country_code?.trim()

        const name = row.country_name?.trim() || code || 'Destination'

        const key = code ? `${code}-${index}` : `local-${index}`

        const href =
          name && name.trim().length > 0
            ? `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}${countryNameToSlug(
                name
              )}`
            : PATH_LIST.DESTINATIONS

        return {
          key,
          href,
          primaryLabel: name,
          flagUrl: row.flag_url?.trim() || null,
          countryCode: code ? normalizeCountryCodeForFlag(code) : null,
        }
      })

      return moveResolvedCountryFirst(countryCards, resolvedCountryCode)
    }

    const rows = activeTab === 'Regions' ? regionalRows : globalRows

    return rows.map((row, index) => {
      const rawName = row.region_name?.trim() || ''

      const href = (() => {
        if (activeTab === 'Global') {
          return `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}global`
        }

        if (!rawName) return PATH_LIST.DESTINATIONS

        const slug = slugifyDestinationName(rawName)

        if (!slug) return PATH_LIST.DESTINATIONS

        return `${PATH_LIST.DESTINATIONS}/${REGION_URL_PREFIX}${slug}`
      })()

      return {
        key: `${activeTab}-${rawName || 'row'}-${index}`,
        href,
        primaryLabel: rawName || 'Region',
        flagUrl: row.flag_url?.trim() || null,
        countryCode: null as string | null,
      }
    })
  }, [activeTab, globalRows, localRows, regionalRows, resolvedCountryCode])

  const hasMoreThanPreview = activeCards.length > PREVIEW_DESTINATION_COUNT

  const visibleCards = listExpanded
    ? activeCards
    : activeCards.slice(0, PREVIEW_DESTINATION_COUNT)

  const viewAllPrimaryLabel =
    activeTab === 'Regions'
      ? 'View all regions'
      : activeTab === 'Global'
        ? 'View all global'
        : 'View all destinations'

  return (
    <section
      ref={sectionRef}
      className='pb-10 md:pb-18 lg:pb-20 text-center scroll-mt-24'
    >
      <div className='w-full max-w-[1335px] mx-auto px-5'>
        <h2 className='font-normal text-[24px] md:text-[28px] lg:text-[30px] leading-[1.2] tracking-[-0.02em] text-center text-black mb-2'>
          {title}
        </h2>

        <p className='font-normal text-base leading-none tracking-[0] text-center text-[#2C2D30] mb-6 md:mb-8'>
          {description}
        </p>

        <div className='flex justify-center items-center gap-4 mb-8 md:mb-14 flex-wrap'>
          {TABS.map(tab => (
            <button
              key={tab}
              type='button'
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 rounded-xl font-semibold text-[15px] leading-none tracking-[0] text-center border transition-all duration-300 ${
                activeTab === tab
                  ? 'border-primary text-primary bg-primary/10 shadow-sm'
                  : 'border-[#C3C3C3] text-[#2C2D30] bg-transparent hover:bg-gray-100 hover:border-gray-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-[24px] lg:gap-[30px] mb-8'>
          {loading ? (
            <div className='col-span-full flex justify-center py-8'>
              <CircularProgress size={30} />
            </div>
          ) : activeCards.length === 0 ? (
            <p className='col-span-full text-[#2C2D30] text-sm'>
              No destinations available for this category right now.
            </p>
          ) : (
            visibleCards.map(card => (
              <Link
                key={card.key}
                href={card.href}
                className='flex items-center justify-between py-4 px-[16px] rounded-[16px] border border-[#DEDEDE] cursor-pointer group no-underline text-inherit hover:border-primary transition-all duration-300'
              >
                <div className='flex items-center gap-4 min-w-0'>
                  <div className='w-12 h-12 md:w-14 md:h-14 rounded-full overflow-hidden flex items-center justify-center shrink-0 transition-transform duration-500 bg-[#f5f5f5]'>
                    {card.flagUrl ? (
                      <img
                        src={resolveFlagSrc(card.flagUrl)}
                        alt=''
                        className='w-full h-full object-cover'
                      />
                    ) : card.countryCode ? (
                      <ReactCountryFlag
                        countryCode={card.countryCode}
                        svg
                        style={{
                          width: '2.5em',
                          height: '2.5em',
                          objectFit: 'cover',
                          borderRadius: '50%',
                        }}
                      />
                    ) : (
                      <span className='text-lg text-[#999]' aria-hidden>
                        ···
                      </span>
                    )}
                  </div>

                  <div className='text-left min-w-0'>
                    <span className='font-normal text-[15px] leading-none tracking-[0] text-black block mb-0.5'>
                      eSIM
                    </span>

                    <span className='font-normal text-[18px] md:text-[20px] leading-none tracking-[-0.02em] text-black truncate block'>
                      {card.primaryLabel}
                    </span>
                  </div>
                </div>

                <div className='w-10 h-10 flex items-center justify-center group-hover:text-white transition-all duration-500 shrink-0'>
                  <ArrowForwardIcon
                    className='text-gray-400'
                    sx={{ fontSize: 18 }}
                  />
                </div>
              </Link>
            ))
          )}
        </div>

        {!loading && activeCards.length > 0 && hasMoreThanPreview && (
          <div className='flex flex-col items-center gap-3'>
            <button
              type='button'
              aria-expanded={listExpanded}
              onClick={() => {
                if (listExpanded) {
                  sectionRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  })
                }

                setListExpanded(v => !v)
              }}
              className='inline-flex bg-primary hover:bg-primary/90 text-white font-semibold text-[15px] p-[12px] md:p-[15px] w-full max-w-[318px] rounded-[10px] transition-all items-center justify-center cursor-pointer border-0'
            >
              {listExpanded ? 'Show less' : viewAllPrimaryLabel}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
