'use client'

import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined'
import ReplayOutlinedIcon from '@mui/icons-material/ReplayOutlined'
import CloseIcon from '@mui/icons-material/Close'
import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material'
import { useEffect, useMemo, useState } from 'react'

import type { PlanApiItem } from '@/components/destinations/DestinationsDataProvider'
import { API_CONFIG } from '@/config/api.config'
import { formatDestinationEsimMoneyAmount } from '@/utils/destinationEsimUnitPrice'

type DestinationPlanDetailsModalProps = Readonly<{
  open: boolean
  onClose: () => void
  plan: PlanApiItem | null
}>

type PolicyBlock = Readonly<{
  activation_policy?: string | null
  install_window_days?: number | null
  validity_days?: number | null
  is_roaming?: boolean | null
  rechargeability?: boolean | null
  topup_grace_window_days?: number | null
  note?: string | null
  description?: string | null
}>

type PackageDetailsData = Readonly<{
  provider_activation_policy?: PolicyBlock | null
  validity_policy?: PolicyBlock | null
  ip_routing?: PolicyBlock | null
  top_up_option?: PolicyBlock | null
  renewals?: PolicyBlock | null
}>

type PackageDetailsResponse = Readonly<{
  success?: boolean
  data?: PackageDetailsData | null
}>

function parsePlanPrice(
  value: string | number | null | undefined
): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

export default function DestinationPlanDetailsModal({
  open,
  onClose,
  plan,
}: DestinationPlanDetailsModalProps) {
  const [packageDetails, setPackageDetails] =
    useState<PackageDetailsData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    if (typeof plan?.id !== 'number') {
      setPackageDetails(null)
      setError(null)
      setIsLoading(false)
      return
    }

    const controller = new AbortController()
    setIsLoading(true)
    setError(null)
    ;(async () => {
      try {
        const res = await fetch(
          `${API_CONFIG.BASE_URL}/plans/${plan.id}/package-details`,
          {
            signal: controller.signal,
          }
        )
        if (!res.ok) {
          setError('Unable to load eSIM details right now.')
          setPackageDetails(null)
          return
        }
        const json = (await res.json()) as PackageDetailsResponse
        setPackageDetails(json?.data ?? null)
      } catch {
        setError('Unable to load eSIM details right now.')
        setPackageDetails(null)
      } finally {
        setIsLoading(false)
      }
    })()

    return () => controller.abort()
  }, [open, plan?.id])

  const selectedPlanPrice = parsePlanPrice(plan?.price)
  const displayPrice =
    selectedPlanPrice === null
      ? 'N/A'
      : formatDestinationEsimMoneyAmount(
          selectedPlanPrice,
          plan?.currency?.trim().toUpperCase() || 'USD'
        )

  const trimmedPlanName = plan?.name?.trim() || ''
  const trimmedPlanDescription = plan?.description?.trim() || ''
  const showPlanDescription =
    Boolean(trimmedPlanDescription) &&
    trimmedPlanDescription.toLowerCase() !== trimmedPlanName.toLowerCase()

  const cards = useMemo(() => {
    const blocks: Array<{
      title: string
      subtitle?: string
      block: PolicyBlock | null | undefined
      icon: React.ReactNode
    }> = [
      {
        title: 'Provider activation policy',
        subtitle: 'When your eSIM starts',
        block: packageDetails?.provider_activation_policy,
        icon: <AccessTimeOutlinedIcon sx={{ fontSize: 18 }} />,
      },
      {
        title: 'Validity policy',
        subtitle: 'How long it lasts',
        block: packageDetails?.validity_policy,
        icon: <CalendarMonthOutlinedIcon sx={{ fontSize: 18 }} />,
      },
      {
        title: 'IP routing',
        subtitle: 'Roaming / IP notes',
        block: packageDetails?.ip_routing,
        icon: <LanguageOutlinedIcon sx={{ fontSize: 18 }} />,
      },
      {
        title: 'Top-up option',
        subtitle: 'Rechargeability',
        block: packageDetails?.top_up_option,
        icon: <ReplayOutlinedIcon sx={{ fontSize: 18 }} />,
      },
      {
        title: 'Renewals',
        subtitle: 'Auto-renew settings',
        block: packageDetails?.renewals,
        icon: <AutorenewOutlinedIcon sx={{ fontSize: 18 }} />,
      },
    ]

    return blocks
      .filter(b => Boolean(b.block))
      .map(b => {
        const roamingLabel = (() => {
          if (typeof b.block?.is_roaming !== 'boolean') return null
          return b.block.is_roaming ? 'Yes' : 'No'
        })()
        const topUpLabel = (() => {
          if (typeof b.block?.rechargeability !== 'boolean') return null
          return b.block.rechargeability ? 'Available' : 'Not available'
        })()

        return {
          ...b,
          description: b.block?.description?.trim() || '',
          note: b.block?.note?.trim() || '',
          lines: [
            b.block?.activation_policy
              ? `Activation: ${b.block.activation_policy}`
              : null,
            typeof b.block?.install_window_days === 'number'
              ? `Install window: ${b.block.install_window_days} days`
              : null,
            typeof b.block?.validity_days === 'number'
              ? `Validity: ${b.block.validity_days} days`
              : null,
            roamingLabel ? `Roaming: ${roamingLabel}` : null,
            topUpLabel ? `Top-up: ${topUpLabel}` : null,
            typeof b.block?.topup_grace_window_days === 'number'
              ? `Top-up grace: ${b.block.topup_grace_window_days} days`
              : null,
          ].filter((v): v is string => Boolean(v)),
        }
      })
  }, [packageDetails])

  const cardBody = (card: {
    description: string
    note: string
    lines: string[]
  }) => {
    const parts = [card.description.trim(), card.note.trim()].filter(Boolean)
    if (parts.length > 0) return parts.join(' ')
    return card.lines.join(' • ')
  }

  let content: React.ReactNode
  if (isLoading) {
    content = (
      <div className='px-4 py-4'>
        <p className='text-[14px] text-[#5B5D63]'>Loading eSIM details...</p>
      </div>
    )
  } else if (error) {
    content = (
      <div className='px-4 py-4'>
        <p className='text-[14px] text-[#B42318]'>{error}</p>
      </div>
    )
  } else if (plan && cards.length > 0) {
    content = (
      <div className='space-y-3 bg-white px-4 py-3'>
        <div className='rounded-[12px] border border-[#E5E7EB] bg-white p-4'>
          <p className='text-[14px] font-semibold text-[#111827] leading-[1.2]'>
            {plan.name ?? 'eSIM plan'}
          </p>
          {showPlanDescription && (
            <p className='mt-1 text-[13px] leading-[1.35] text-[#4B5563]'>
              {trimmedPlanDescription}
            </p>
          )}
          <div className='mt-3 flex flex-wrap gap-2'>
            {plan.data_label && (
              <span className='inline-flex items-center rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[12px] font-semibold text-[#374151]'>
                {plan.data_label}
              </span>
            )}
            {typeof plan.validity_days === 'number' && (
              <span className='inline-flex items-center rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[12px] font-semibold text-[#374151]'>
                {plan.validity_days} days
              </span>
            )}
            <span className='inline-flex items-center rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[12px] font-semibold text-[#374151]'>
              {displayPrice} {plan.currency ?? ''}
            </span>
          </div>
        </div>

        <div className='rounded-[18px] bg-white px-4 py-2'>
          <div className='space-y-0'>
            {cards.map((card, idx) => (
              <div key={card.title} className='py-3'>
                <div className='flex gap-3'>
                  <div className='mt-0.5 text-[#111827]' aria-hidden='true'>
                    {card.icon}
                  </div>
                  <div className='min-w-0'>
                    <p className='text-[13px] font-semibold text-[#111827] leading-[1.3]'>
                      {card.title}
                    </p>
                    <p className='mt-1 text-[12px] leading-normal text-[#4B5563]'>
                      {cardBody(card)}
                    </p>
                  </div>
                </div>
                {idx < cards.length - 1 && (
                  <div className='mt-3 border-t border-[#E5E7EB]' />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  } else {
    content = (
      <div className='px-4 py-4 pl-6'>
        <p className='text-[14px] text-[#5B5D63]'>
          No eSIM details are available for the selected plan yet.
        </p>
      </div>
    )
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='sm'
      PaperProps={{
        sx: {
          borderRadius: 3,
          m: { xs: 2, sm: 3 },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pr: 1.5,
          bgcolor: '#ffffff',
          borderBottom: '1px solid #E5E7EB',
        }}
      >
        <span className='text-[16px] font-semibold text-[#111827]'>
          Package details
        </span>
        <IconButton
          size='small'
          onClick={onClose}
          aria-label='Close package details'
          sx={{
            bgcolor: 'rgba(255,255,255,0.75)',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.95)' },
          }}
        >
          <CloseIcon fontSize='small' />
        </IconButton>
      </DialogTitle>
      <DialogContent
        sx={{
          bgcolor: '#ffffff',
          p: 0,
        }}
      >
        {content}
      </DialogContent>
    </Dialog>
  )
}
