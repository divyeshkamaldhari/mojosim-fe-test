import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import {
  formatPlanDataLabelShort,
  isUnlimitedPlanRow,
} from '@/utils/destinationDataMode'
import type { Esim } from '@/types/esim'
import type { Order } from '@/types/order'

dayjs.extend(relativeTime)

export function formatCurrency(amount: string, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(Number(amount))
}

export function formatDate(value: string | null): string {
  if (!value) return 'Not available'
  return dayjs(value).format('MM/DD/YYYY')
}

export function formatDateTime(value: string | null): string {
  if (!value) return 'Not available'
  return dayjs(value).format('MM/DD/YYYY, h:mm:ss A')
}

export function formatRelativeTime(value: string | null): string {
  if (!value) return 'Not available'
  return dayjs(value).fromNow()
}

export function formatDataAmount(valueMb: number): string {
  if (valueMb >= 1024) {
    const valueGb = valueMb / 1024
    return `${valueGb % 1 === 0 ? valueGb.toFixed(0) : valueGb.toFixed(1)} GB`
  }

  return `${valueMb} MB`
}

export function formatPlanDataDisplay(row: {
  data_mb?: number | null
  data_label?: string | null
}): string {
  const label = typeof row.data_label === 'string' ? row.data_label.trim() : ''
  if (label.length > 0) return label

  if (typeof row.data_mb === 'number' && row.data_mb > 0) {
    return formatDataAmount(row.data_mb)
  }

  return 'Data not available'
}

export function getUsagePercentage(usedMb: number, totalMb: number): number {
  if (totalMb <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((usedMb / totalMb) * 100)))
}

export function isUnlimitedEsim(
  esim: Pick<Esim, 'data_mb' | 'data_label'>
): boolean {
  return isUnlimitedPlanRow(esim)
}

/** Plan allowance for display — uses data_label (e.g. Unlimited, 5 GB) when not metered by data_mb. */
export function formatEsimDataAllowance(
  esim: Pick<Esim, 'data_mb' | 'data_label'>
): string {
  if (isUnlimitedEsim(esim)) {
    return formatPlanDataLabelShort(esim) || 'Unlimited'
  }

  if (esim.data_mb > 0) {
    return formatDataAmount(esim.data_mb)
  }

  const fromLabel = formatPlanDataLabelShort(esim)
  return fromLabel.length > 0 ? fromLabel : 'Data not available'
}

export function esimShowsMeteredUsage(
  esim: Pick<Esim, 'data_mb' | 'data_label'>
): boolean {
  return !isUnlimitedEsim(esim) && esim.data_mb > 0
}

export function getDaysUntil(dateValue: string | null): number | null {
  if (!dateValue) return null
  return dayjs(dateValue).startOf('day').diff(dayjs().startOf('day'), 'day')
}

export function formatExpiresInLabel(daysUntil: number): string {
  if (daysUntil === 0) {
    return 'Expires today'
  }
  if (daysUntil === 1) {
    return 'Expires tomorrow'
  }
  return `Expires in ${daysUntil} days`
}

function getBillingSnapshot(order: Order): Record<string, unknown> | null {
  if (
    !order.billing_snapshot ||
    typeof order.billing_snapshot !== 'object' ||
    Array.isArray(order.billing_snapshot)
  ) {
    return null
  }

  return order.billing_snapshot
}

function getSnapshotString(order: Order, key: string): string | null {
  const snapshot = getBillingSnapshot(order)
  const value = snapshot?.[key]
  return typeof value === 'string' && value.length > 0 ? value : null
}

function getSnapshotNumber(order: Order, key: string): number | null {
  const snapshot = getBillingSnapshot(order)
  const value = snapshot?.[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export function getOrderPlanName(order: Order): string {
  return (
    getSnapshotString(order, 'name') ??
    order.plan?.name ??
    `Plan #${order.plan_id}`
  )
}

export function getOrderDataLabel(order: Order): string {
  return (
    getSnapshotString(order, 'data_label') ??
    order.plan?.data_label ??
    'Data not available'
  )
}

export function getOrderValidityLabel(order: Order): string {
  const explicitLabel = getSnapshotString(order, 'validity_label')
  if (explicitLabel) {
    return explicitLabel
  }

  const validityDays =
    getSnapshotNumber(order, 'validity_days') ??
    order.plan?.validity_days ??
    null
  return validityDays !== null
    ? `${validityDays} Days`
    : 'Validity not available'
}

export function getOrderPlanSubtitle(order: Order): string {
  const parts: string[] = []
  const dataLabel = getOrderDataLabel(order)
  const validityLabel = getOrderValidityLabel(order)

  if (dataLabel !== 'Data not available') {
    parts.push(dataLabel)
  }
  if (validityLabel !== 'Validity not available') {
    parts.push(validityLabel)
  }

  return parts.length > 0 ? parts.join(' · ') : `Plan #${order.plan_id}`
}

export function getOrderTypeLabel(value: Order['order_type']): string {
  switch (value) {
    case 'new':
      return 'New'
    case 'renewal':
      return 'Renewal'
    default:
      return 'Top-up'
  }
}

export function getPlanTypeLabel(value: Esim['plan_type']): string {
  switch (value) {
    case 'local':
      return 'Local'
    case 'regional':
      return 'Regional'
    default:
      return 'Global'
  }
}

export function isEsimBeingPrepared(
  lifecycleState: Esim['lifecycle_state'],
  iccid?: string | null
): boolean {
  return lifecycleState === 'created' || iccid === null || iccid === undefined
}

export function canTopUpEsim(esim: Esim): boolean {
  return esim.lifecycle_state === 'activated'
}

export function canRenewEsim(esim: Esim): boolean {
  return esim.lifecycle_state === 'expired'
}

export function canRefreshEsimUsage(esim: Esim): boolean {
  return (
    esim.lifecycle_state !== 'deactivated' &&
    !isEsimBeingPrepared(esim.lifecycle_state, esim.iccid)
  )
}

const SUPPORT_ESIM_STATES = new Set<Esim['lifecycle_state']>([
  'assigned',
  'activated',
  'suspended',
  'expired',
])

const SUPPORT_ESIM_STATE_RANK: Record<Esim['lifecycle_state'], number> = {
  activated: 0,
  assigned: 1,
  suspended: 2,
  expired: 3,
  created: 4,
  deactivated: 5,
}

export function isEsimEligibleForSupport(esim: Esim): boolean {
  return SUPPORT_ESIM_STATES.has(esim.lifecycle_state)
}

export function formatOrderReference(orderId: number): string {
  return `#${orderId}`
}

export function formatTicketReference(ticketId: number): string {
  return `#${ticketId}`
}

export function formatInvoiceNumber(invoiceNumber: string): string {
  const trimmed = invoiceNumber.trim()
  const match = /^INV-(\d{4})-(\d+)$/.exec(trimmed)

  if (!match) {
    return trimmed
  }

  const sequence = Number.parseInt(match[2], 10)
  if (!Number.isFinite(sequence)) {
    return trimmed
  }

  return `INV-${match[1]}-${sequence}`
}

export function formatEsimLineReference(esimId: number): string {
  return `eSIM #${esimId}`
}

export function formatIccidEnding(iccid: string | null | undefined): string {
  if (iccid === null || iccid === undefined) {
    return 'ICCID pending'
  }
  const tail = iccid.trim().slice(-4)
  return tail.length > 0 ? `ICCID ···${tail}` : 'ICCID unavailable'
}

export function compareEsimsForSupportPicker(a: Esim, b: Esim): number {
  const byState =
    SUPPORT_ESIM_STATE_RANK[a.lifecycle_state] -
    SUPPORT_ESIM_STATE_RANK[b.lifecycle_state]
  if (byState !== 0) return byState

  return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
}

export function getEsimSupportMetaParts(esim: Esim): string[] {
  const parts = [
    `Order ${formatOrderReference(esim.order_id)}`,
    formatEsimLineReference(esim.id),
    formatIccidEnding(esim.iccid),
  ]

  if (esim.expires_at) {
    parts.push(`Expires ${formatDate(esim.expires_at)}`)
  } else if (esim.activated_at) {
    parts.push(`Activated ${formatDate(esim.activated_at)}`)
  } else {
    parts.push(`Added ${formatDate(esim.created_at)}`)
  }

  return parts
}

export function getEsimUsageStats(esim: Esim): {
  usedMb: number
  remainingMb: number
  totalMb: number
  isUnlimited: boolean
  allowanceLabel: string
  showMeteredUsage: boolean
} {
  const isUnlimited = isUnlimitedEsim(esim)
  const usedMb = esim.latest_usage?.data_used_mb ?? 0
  const remainingMb = isUnlimited
    ? 0
    : (esim.latest_usage?.data_remaining_mb ?? esim.data_mb)
  const totalMb = isUnlimited ? 0 : esim.data_mb

  return {
    usedMb,
    remainingMb,
    totalMb,
    isUnlimited,
    allowanceLabel: formatEsimDataAllowance(esim),
    showMeteredUsage: esimShowsMeteredUsage(esim),
  }
}
