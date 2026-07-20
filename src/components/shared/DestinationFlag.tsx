'use client'

import type { CSSProperties } from 'react'
import ReactCountryFlag from 'react-country-flag'

import { isIsoCountryCode } from '@/utils/providerCountryCode'
import { resolveFlagSrc } from '@/utils/resolveFlagSrc'

type DestinationFlagProps = Readonly<{
  countryCode: string
  flagUrl?: string | null
  className?: string
  style?: CSSProperties
}>

export function DestinationFlag({
  countryCode,
  flagUrl,
  className,
  style,
}: DestinationFlagProps) {
  const trimmedUrl = flagUrl?.trim()
  if (trimmedUrl) {
    return (
      <img
        src={resolveFlagSrc(trimmedUrl)}
        alt=''
        className={className}
        style={style}
        referrerPolicy='no-referrer'
      />
    )
  }

  if (isIsoCountryCode(countryCode)) {
    return (
      <ReactCountryFlag
        countryCode={countryCode}
        svg
        className={className}
        style={style}
      />
    )
  }

  return <span className={className} style={style} aria-hidden />
}

type DestinationFlagBadgeProps = Readonly<{
  countryCode?: string
  flagUrl?: string | null
  label?: string
  size?: number
}>

export function DestinationFlagBadge({
  countryCode = '',
  flagUrl,
  label = '',
  size = 28,
}: DestinationFlagBadgeProps) {
  const resolvedCode = countryCode.trim()
  const hasFlag = Boolean(flagUrl?.trim()) || isIsoCountryCode(resolvedCode)

  return (
    <span
      className='inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F3F4F6]'
      style={{ width: size, height: size }}
    >
      {hasFlag ? (
        <DestinationFlag
          countryCode={resolvedCode}
          flagUrl={flagUrl}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : (
        <span
          className='text-[11px] font-semibold leading-none text-[#6B7280]'
          aria-hidden
        >
          {label.trim().slice(0, 1).toUpperCase() || '?'}
        </span>
      )}
    </span>
  )
}
