'use client'

import type { DestinationDataMode } from '@/utils/destinationDataMode'

const MODES: readonly DestinationDataMode[] = ['standard', 'unlimited']

type DestinationDataModeTabsProps = {
  value: DestinationDataMode
  onChange: (mode: DestinationDataMode) => void
  standardLabel: string
  unlimitedLabel: string
  ariaLabel: string
}

export default function DestinationDataModeTabs({
  value,
  onChange,
  standardLabel,
  unlimitedLabel,
  ariaLabel,
  availableModes = MODES,
}: DestinationDataModeTabsProps & {
  availableModes?: readonly DestinationDataMode[]
}) {
  if (availableModes.length <= 1) return null

  const labels: Record<DestinationDataMode, string> = {
    standard: standardLabel,
    unlimited: unlimitedLabel,
  }

  return (
    <div
      role='tablist'
      aria-label={ariaLabel}
      className={`grid w-full rounded-full border border-[#E3E3E3] bg-[#EBEBEB] p-1 ${
        availableModes.length === 2 ? 'grid-cols-2' : 'grid-cols-1'
      }`}
    >
      {availableModes.map(mode => {
        const isActive = value === mode
        return (
          <button
            key={mode}
            type='button'
            role='tab'
            aria-selected={isActive}
            onClick={() => onChange(mode)}
            className={`rounded-full py-2.5 text-center text-[14px] leading-none tracking-normal transition-all duration-200 ${
              isActive
                ? 'border border-[#DCDCDC] bg-white font-semibold text-[#2C2D30] shadow-[0_1px_4px_rgba(0,0,0,0.12)]'
                : 'border border-transparent bg-transparent font-medium text-[#5B5D63] hover:text-[#2C2D30] hover:bg-black/5'
            }`}
          >
            {labels[mode]}
          </button>
        )
      })}
    </div>
  )
}
